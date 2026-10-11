const mongoose = require('mongoose');
const CustomLobby = require('../models/CustomLobby');
const User = require('../models/User');
const {
  getRequiredKickVotes,
  hasSongSubmission,
  upsertLobbyRating,
} = require('../utils/customLobby');
const { createFirstRound } = require('../utils/tournament');

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

const getLobbyByCode = (code) => CustomLobby.findOne({ code });
const isOpenLobby = (lobby) => ['waiting', 'submitting'].includes(lobby.status);

const createLobby = async (userId) => {
  const user = await User.findById(userId).select('username');
  if (!user) return { status: 404, message: 'Your account could not be found' };

  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = String(Math.floor(1000 + Math.random() * 9000));
    try {
      const lobby = await CustomLobby.create({
        code,
        hostId: userId,
        participants: [{ userId, username: user.username }],
      });
      return { status: 201, lobby: formatLobby(lobby, userId) };
    } catch (error) {
      if (error.code !== 11000) throw error;
    }
  }

  throw new Error('Could not generate a unique lobby code after 10 attempts');
};

const joinLobby = async (code, userId) => {
  const user = await User.findById(userId).select('username');
  if (!user) return { status: 404, message: 'Your account could not be found' };

  const lobby = await getLobbyByCode(code);
  if (!lobby) return { status: 404, message: 'No lobby was found with that code' };
  if (lobby.kickedUserIds.some((kickedId) => kickedId.equals(userId))) {
    return { status: 403, message: 'You were vote-kicked from this lobby' };
  }
  if (lobby.participants.some((participant) => participant.userId.equals(userId))) {
    return { status: 200, lobby: formatLobby(lobby, userId) };
  }
  if (lobby.status !== 'waiting') {
    return { status: 409, message: 'This lobby is no longer accepting players' };
  }

  const updatedLobby = await CustomLobby.findOneAndUpdate(
    { _id: lobby._id, status: 'waiting', 'participants.userId': { $ne: userId } },
    { $push: { participants: { userId, username: user.username } } },
    { new: true, runValidators: true }
  );
  if (!updatedLobby) return { status: 409, message: 'This lobby just started; try another code' };
  return { status: 200, lobby: formatLobby(updatedLobby, userId) };
};

const startSubmissions = async (code, userId) => {
  const lobby = await getLobbyByCode(code);
  if (!lobby) return { status: 404, message: 'Lobby not found' };
  if (!lobby.hostId.equals(userId)) return { status: 403, message: 'Only the host can lock the lobby' };
  if (lobby.status !== 'waiting') return { status: 409, message: 'This lobby has already started' };
  if (lobby.participants.length < 2) {
    return { status: 409, message: 'At least two players are needed to start a battle' };
  }

  lobby.status = 'submitting';
  await lobby.save();
  return { status: 200, lobby: formatLobby(lobby, userId) };
};

const createRoundMatches = (lobby, players, round) => createFirstRound(players).map(
  ([player1, player2], position) => {
    const eligibleVoters = player2 && lobby.participants.some((player) => (
      !player.userId.equals(player1.userId) && !player.userId.equals(player2.userId)
    ));
    return {
      round,
      position,
      player1Id: player1.userId,
      player2Id: player2?.userId || null,
      status: player2 ? (eligibleVoters ? 'voting' : 'awaiting-host') : 'bye',
      winnerId: player2 ? undefined : player1.userId,
    };
  }
);

const progressLobby = (lobby) => {
  const roundMatches = lobby.matches.filter((match) => match.round === lobby.currentRound);
  if (!roundMatches.length || roundMatches.some((match) => !['completed', 'bye'].includes(match.status))) {
    return;
  }

  const winners = roundMatches.map((match) => match.winnerId).filter(Boolean);
  if (winners.length === 1) {
    lobby.championId = winners[0];
    lobby.status = 'completed';
    return;
  }

  const players = winners.map((winnerId) => lobby.participants.find(
    (participant) => participant.userId.equals(winnerId)
  ));
  lobby.currentRound += 1;
  lobby.matches.push(...createRoundMatches(lobby, players, lobby.currentRound));
};

const buildBracketIfReady = async (lobbyId) => {
  let lobby = await CustomLobby.findById(lobbyId);
  if (!lobby) return null;

  if (lobby.status === 'submitting' && lobby.participants.every(hasSongSubmission)) {
    lobby = await CustomLobby.findOneAndUpdate(
      { _id: lobbyId, status: 'submitting' },
      { $set: { status: 'building' } },
      { new: true }
    );
  }

  if (
    lobby?.status === 'building'
    && lobby.matches.length === 0
    && lobby.participants.every(hasSongSubmission)
  ) {
    const matches = createRoundMatches(
      lobby,
      lobby.participants.map((player) => ({ userId: player.userId, username: player.username })),
      1
    );
    const update = await CustomLobby.updateOne(
      { _id: lobbyId, status: 'building', matches: { $size: 0 } },
      {
        $set: {
          matches,
          currentRound: 1,
          status: 'in-progress',
        },
      }
    );
    if (update.modifiedCount) {
      lobby = await CustomLobby.findById(lobbyId);
      progressLobby(lobby);
      await lobby.save();
    }
  }

  return CustomLobby.findById(lobbyId);
};

const submitSong = async (code, userId, songUrl) => {
  if (typeof songUrl !== 'string' || !isHttpUrl(songUrl.trim())) {
    return { status: 400, message: 'Enter a valid song link starting with http:// or https://' };
  }
  const lobby = await getLobbyByCode(code);
  if (!lobby) return { status: 404, message: 'Lobby not found' };
  if (lobby.status !== 'submitting') {
    return { status: 409, message: 'This lobby is not accepting song submissions' };
  }
  if (!lobby.participants.some((player) => player.userId.equals(userId))) {
    return { status: 403, message: 'Join this lobby before submitting a song' };
  }

  const updatedLobby = await CustomLobby.findOneAndUpdate(
    {
      _id: lobby._id,
      status: 'submitting',
      participants: {
        $elemMatch: {
          userId,
          $or: [
            { songUrl: { $exists: false } },
            { songUrl: null },
            { songUrl: '' },
          ],
        },
      },
    },
    { $set: { 'participants.$.songUrl': songUrl.trim() } },
    { new: true }
  );
  if (!updatedLobby) {
    const currentLobby = await getLobbyByCode(code);
    const currentPlayer = currentLobby?.participants.find((player) => player.userId.equals(userId));
    if (currentPlayer && hasSongSubmission(currentPlayer)) {
      const repairedLobby = await buildBracketIfReady(currentLobby._id);
      return { status: 200, lobby: formatLobby(repairedLobby, userId) };
    }
    return { status: 409, message: 'This lobby has started or your song could not be saved' };
  }

  const currentLobby = await buildBracketIfReady(updatedLobby._id);
  return { status: 200, lobby: formatLobby(currentLobby, userId) };
};

const voteKick = async (code, targetId, voterId) => {
  if (!mongoose.isValidObjectId(targetId)) return { status: 400, message: 'Invalid player' };
  const lobby = await getLobbyByCode(code);
  if (!lobby) return { status: 404, message: 'Lobby not found' };
  if (!isOpenLobby(lobby)) return { status: 409, message: 'Players cannot be removed after the bracket starts' };
  if (lobby.hostId.equals(targetId)) return { status: 400, message: 'The lobby host cannot be vote-kicked' };
  if (targetId.toString() === voterId.toString()) {
    return { status: 400, message: 'You cannot vote to kick yourself' };
  }
  if (!lobby.participants.some((player) => player.userId.equals(targetId))) {
    return { status: 404, message: 'That player is not in this lobby' };
  }
  if (!lobby.participants.some((player) => player.userId.equals(voterId))) {
    return { status: 403, message: 'Only lobby players can vote to kick' };
  }

  const eligibleCount = lobby.participants.length - 1;
  const requiredVotes = getRequiredKickVotes(lobby.participants.length);
  if (eligibleCount < 2) {
    return { status: 409, message: 'At least three players are needed to vote-kick someone' };
  }

  let proposal = lobby.kickVotes.find((vote) => vote.targetId.equals(targetId));
  if (!proposal) {
    const created = await CustomLobby.updateOne(
      {
        _id: lobby._id,
        status: lobby.status,
        participants: {
          $all: [
            { $elemMatch: { userId: voterId } },
            { $elemMatch: { userId: targetId } },
          ],
        },
        kickVotes: { $not: { $elemMatch: { targetId } } },
      },
      { $push: { kickVotes: { targetId, voterIds: [voterId] } } }
    );
    if (!created.modifiedCount) {
      return { status: 409, message: 'The kick vote changed. Refresh the lobby and try again.' };
    }
  } else if (!proposal.voterIds.some((id) => id.equals(voterId))) {
    const voteResult = await CustomLobby.updateOne(
      {
        _id: lobby._id,
        status: lobby.status,
        kickVotes: { $elemMatch: { targetId, voterIds: { $ne: voterId } } },
      },
      { $addToSet: { 'kickVotes.$[proposal].voterIds': voterId } },
      { arrayFilters: [{ 'proposal.targetId': targetId }] }
    );
    if (!voteResult.modifiedCount) {
      return { status: 409, message: 'Your vote could not be recorded. Refresh the lobby and try again.' };
    }
  }

  let updatedLobby = await CustomLobby.findById(lobby._id);
  proposal = updatedLobby.kickVotes.find((vote) => vote.targetId.equals(targetId));
  if (proposal && proposal.voterIds.length >= requiredVotes) {
    const voterIds = proposal.voterIds;
    await CustomLobby.updateOne(
      {
        _id: lobby._id,
        status: updatedLobby.status,
        hostId: { $ne: targetId },
        kickVotes: { $elemMatch: { targetId, voterIds: { $all: voterIds } } },
      },
      {
        $pull: {
          participants: { userId: targetId },
        },
        $addToSet: { kickedUserIds: targetId },
        $set: { kickVotes: [] },
      }
    );
    updatedLobby = await buildBracketIfReady(lobby._id);
  }

  return { status: 200, lobby: formatLobby(updatedLobby, voterId) };
};

const submitRatings = async (code, matchId, voterId, ratings) => {
  if (
    !Array.isArray(ratings)
    || ratings.length !== 2
    || ratings.some((rating) => !Number.isInteger(rating) || rating < 1 || rating > 10)
  ) {
    return { status: 400, message: 'Rate both songs from 1 to 10' };
  }

  const lobby = await getLobbyByCode(code);
  if (!lobby) return { status: 404, message: 'Lobby not found' };
  if (lobby.status !== 'in-progress') return { status: 409, message: 'This battle is not accepting ratings' };
  const match = lobby.matches.id(matchId);
  if (!match || match.round !== lobby.currentRound || match.status !== 'voting') {
    return { status: 409, message: 'This duel is not accepting ratings' };
  }
  if (!lobby.participants.some((player) => player.userId.equals(voterId))) {
    return { status: 403, message: 'Only lobby players can rate this duel' };
  }
  if (match.player1Id.equals(voterId) || match.player2Id.equals(voterId)) {
    return { status: 403, message: 'You cannot rate a duel you are playing in' };
  }
  upsertLobbyRating(match.votes, voterId, ratings);
  const eligibleVoters = lobby.participants.filter((player) => (
    !player.userId.equals(match.player1Id) && !player.userId.equals(match.player2Id)
  ));
  if (match.votes.length === eligibleVoters.length) {
    match.score1 = match.votes.reduce((total, vote) => total + vote.ratings[0], 0);
    match.score2 = match.votes.reduce((total, vote) => total + vote.ratings[1], 0);
    if (match.score1 === match.score2) {
      match.status = 'awaiting-host';
    } else {
      match.status = 'completed';
      match.winnerId = match.score1 > match.score2 ? match.player1Id : match.player2Id;
    }
    if (match.status === 'completed') progressLobby(lobby);
  }

  await lobby.save();
  return { status: 201, lobby: formatLobby(lobby, voterId) };
};

const chooseWinner = async (code, matchId, winnerId, hostId) => {
  if (!mongoose.isValidObjectId(winnerId)) return { status: 400, message: 'Choose a valid player' };
  const lobby = await getLobbyByCode(code);
  if (!lobby) return { status: 404, message: 'Lobby not found' };
  if (!lobby.hostId.equals(hostId)) return { status: 403, message: 'Only the host can break a tie' };
  const match = lobby.matches.id(matchId);
  if (!match || match.round !== lobby.currentRound || match.status !== 'awaiting-host') {
    return { status: 409, message: 'The host can only decide a tied duel' };
  }
  if (!match.player1Id.equals(winnerId) && !match.player2Id.equals(winnerId)) {
    return { status: 400, message: 'Winner must be one of the players in this duel' };
  }
  match.winnerId = winnerId;
  match.status = 'completed';
  progressLobby(lobby);
  await lobby.save();
  return { status: 200, lobby: formatLobby(lobby, hostId) };
};

const getLobby = async (code, userId) => {
  let lobby = await getLobbyByCode(code);
  if (!lobby) return { status: 404, message: 'Lobby not found' };
  if (lobby.kickedUserIds.some((kickedId) => kickedId.equals(userId))) {
    return { status: 200, lobby: { code: lobby.code, isKicked: true } };
  }
  if (!lobby.participants.some((participant) => participant.userId.equals(userId))) {
    return { status: 403, message: 'You are not a player in this lobby' };
  }
  if (lobby.status === 'submitting' || lobby.status === 'building') {
    lobby = await buildBracketIfReady(lobby._id);
  }
  return { status: 200, lobby: formatLobby(lobby, userId) };
};

const formatLobby = (lobby, userId) => {
  const isHost = lobby.hostId.equals(userId);
  const participantsById = new Map(lobby.participants.map((player) => [
    player.userId.toString(),
    {
      userId: player.userId,
      username: player.username,
      songUrl: player.songUrl || null,
      isYou: player.userId.toString() === userId.toString(),
    },
  ]));
  const kickVotes = lobby.kickVotes.map((vote) => {
    if (!participantsById.has(vote.targetId.toString())) return null;
    const requiredVotes = getRequiredKickVotes(lobby.participants.length);
    const summary = {
      targetId: vote.targetId,
      votesReceived: vote.voterIds.length,
      requiredVotes,
      hasVoted: vote.voterIds.some((id) => id.equals(userId)),
    };
    participantsById.get(vote.targetId.toString()).kickVote = summary;
    return summary;
  }).filter(Boolean);
  return {
    code: lobby.code,
    hostId: lobby.hostId,
    isHost,
    kickVotes,
    status: lobby.status,
    currentRound: lobby.currentRound,
    participants: [...participantsById.values()].map((player) => ({
      ...player,
      isYou: player.userId.toString() === userId.toString(),
      hasSubmitted: hasSongSubmission(player),
      canBeVoteKicked: isOpenLobby(lobby)
        && !player.userId.equals(lobby.hostId)
        && !player.userId.equals(userId)
        && lobby.participants.length >= 3,
      ...(lobby.status === 'in-progress' || lobby.status === 'completed'
        ? {}
        : { songUrl: undefined }),
    })),
    champion: lobby.championId
      ? participantsById.get(lobby.championId.toString()) || null
      : null,
    rounds: [...new Set(lobby.matches.map((match) => match.round))].map((round) => ({
      number: round,
      matches: lobby.matches.filter((match) => match.round === round).map((match) => {
        const eligibleVoters = lobby.participants.filter((player) => (
          !player.userId.equals(match.player1Id) && !player.userId.equals(match.player2Id)
        ));
        const player1 = participantsById.get(match.player1Id.toString());
        const player2 = match.player2Id
          ? participantsById.get(match.player2Id.toString())
          : null;
        return {
          id: match._id,
          position: match.position,
          player1,
          player2,
          status: match.status,
          winnerId: match.winnerId,
          score1: match.status === 'completed' ? match.score1 : null,
          score2: match.status === 'completed' ? match.score2 : null,
          votesReceived: match.votes.length,
          eligibleVoterCount: eligibleVoters.length,
          hasVoted: match.votes.some((vote) => vote.voterId.equals(userId)),
          myRatings: match.votes.find((vote) => vote.voterId.equals(userId))?.ratings || null,
          canVote: match.status === 'voting'
            && eligibleVoters.some((player) => player.userId.equals(userId)),
          canChooseWinner: isHost && match.status === 'awaiting-host',
        };
      }),
    })),
  };
};

module.exports = {
  chooseWinner,
  createLobby,
  getLobby,
  joinLobby,
  startSubmissions,
  submitRatings,
  submitSong,
  voteKick,
  getRequiredKickVotes,
};
