const mongoose = require('mongoose');
const BattleMatch = require('../models/BattleMatch');
const BattleVote = require('../models/BattleVote');
const Submission = require('../models/Submission');
const Tournament = require('../models/Tournament');
const TournamentReset = require('../models/TournamentReset');
const User = require('../models/User');
const {
  createFirstRound,
  formatBattlePlayer,
  getCurrentMonth,
  getSubmissionWindow,
  scoreVotes,
} = require('../utils/tournament');

const isDuplicateKeyError = (error) => {
  if (Array.isArray(error.writeErrors)) {
    return error.writeErrors.length > 0
      && error.writeErrors.every((writeError) => writeError.code === 11000);
  }
  return error.code === 11000;
};

const createInitialMatches = async (tournament, submissions, session = null) => {
  const entrants = submissions.map((submission) => ({
    userId: submission.userId._id,
    username: submission.userId.username,
    songs: submission.songs.map((song) => ({
      songUrl: song.songUrl,
      isStar: song.isStar,
    })),
  }));
  const participantIds = entrants.map((player) => player.userId);
  const pairings = createFirstRound(entrants);
  const operations = pairings.map(([player1, player2], position) => {
    const eligibleVoterIds = participantIds.filter((id) => (
      !player1.userId.equals(id) && (!player2 || !player2.userId.equals(id))
    ));
    return {
      updateOne: {
        filter: { tournamentId: tournament._id, round: 1, position },
        update: {
          $setOnInsert: {
            tournamentId: tournament._id,
            round: 1,
            position,
            player1,
            player2,
            eligibleVoterIds,
            status: player2 ? (eligibleVoterIds.length ? 'voting' : 'awaiting-admin') : 'bye',
            winnerId: player2 ? undefined : player1.userId,
          },
        },
        upsert: true,
      },
    };
  });

  try {
    await BattleMatch.bulkWrite(operations, { ordered: false, session });
  } catch (error) {
    if (!isDuplicateKeyError(error)) throw error;
  }
  await Tournament.updateOne(
    { _id: tournament._id, status: 'building' },
    { $set: { status: 'in-progress' } },
    { session }
  );
};

const createNextRound = async (tournament, roundMatches, session = null) => {
  const winners = roundMatches.map((match) => {
    const winnerId = match.winnerId;
    return match.player1.userId.equals(winnerId) ? match.player1 : match.player2;
  });
  const participantIds = tournament.participantIds;
  const operations = [];

  for (let index = 0; index < winners.length; index += 2) {
    const player1 = winners[index];
    const player2 = winners[index + 1] || null;
    const eligibleVoterIds = participantIds.filter((id) => (
      !player1.userId.equals(id) && (!player2 || !player2.userId.equals(id))
    ));
    const position = Math.floor(index / 2);
    const match = {
      tournamentId: tournament._id,
      round: tournament.currentRound + 1,
      position,
      player1,
      player2,
      eligibleVoterIds,
      status: player2 ? (eligibleVoterIds.length ? 'voting' : 'awaiting-admin') : 'bye',
      winnerId: player2 ? undefined : player1.userId,
    };
    operations.push({
      updateOne: {
        filter: {
          tournamentId: tournament._id,
          round: match.round,
          position,
        },
        update: { $setOnInsert: match },
        upsert: true,
      },
    });
  }

  if (operations.length) {
    try {
      await BattleMatch.bulkWrite(operations, { ordered: false, session });
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
    }
  }

  await Tournament.updateOne(
    { _id: tournament._id, status: 'in-progress', currentRound: tournament.currentRound },
    { $inc: { currentRound: 1 } },
    { session }
  );
};

const finishTournament = async (tournament, winnerId, session = null) => {
  if (!session) {
    const innerSession = await mongoose.startSession();
    try {
      await innerSession.withTransaction(async () => {
        await _finishTournament(tournament, winnerId, innerSession);
      });
      return;
    } finally {
      await innerSession.endSession();
    }
  }
  await _finishTournament(tournament, winnerId, session);
};

const _finishTournament = async (tournament, winnerId, session) => {
  const result = await Tournament.updateOne(
    {
      _id: tournament._id,
      status: 'in-progress',
      currentRound: tournament.currentRound,
      championId: { $exists: false },
    },
    {
      $set: { status: 'completed', championId: winnerId, completedAt: new Date() },
    },
    { session }
  );

  if (result.modifiedCount) {
    await User.updateOne({ _id: winnerId }, { $inc: { wins: 1 } }, { session });
  }
};

const progressTournament = async (tournamentId) => {
  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      for (let step = 0; step < 64; step += 1) {
        const tournament = await Tournament.findById(tournamentId).session(session);
        if (!tournament || tournament.status !== 'in-progress') return;

        const roundMatches = await BattleMatch.find({
          tournamentId,
          round: tournament.currentRound,
        }).sort({ position: 1 }).session(session);
        if (!roundMatches.length || roundMatches.some((match) => !['completed', 'bye'].includes(match.status))) {
          return;
        }

        const winners = roundMatches.map((match) => match.winnerId).filter(Boolean);
        if (winners.length === 1) {
          await finishTournament(tournament, winners[0]);
          return;
        }
        if (winners.length < 2) return;

        await createNextRound(tournament, roundMatches, session);
      }
    });
  } finally {
    await session.endSession();
  }
};

const ensureTournament = async (date = new Date()) => {
  const month = getCurrentMonth(date);
  const submissions = await Submission.find({ month, 'songs.2': { $exists: true } })
    .populate('userId', 'username')
    .sort({ submittedAt: 1 });
  const validSubmissions = submissions.filter((submission) => (
    submission.userId && submission.songs?.length === 3
  ));

  if (validSubmissions.length < 2) {
    return {
      phase: validSubmissions.length ? 'awaiting-entrants' : 'no-entrants',
      month,
      entrantCount: validSubmissions.length,
    };
  }

  let tournament;
  try {
    tournament = await Tournament.findOneAndUpdate(
      { month },
      {
        $setOnInsert: {
          month,
          status: 'building',
          currentRound: 1,
          participantIds: validSubmissions.map((submission) => submission.userId._id),
        },
      },
      { new: true, upsert: true }
    );
  } catch (error) {
    if (error.code !== 11000) throw error;
    tournament = await Tournament.findOne({ month });
  }

  if (tournament.status === 'building') {
    await createInitialMatches(tournament, validSubmissions);
  }
  if (tournament.status === 'in-progress') {
    await progressTournament(tournament._id);
  }

  return Tournament.findById(tournament._id);
};

const getBattleState = async (userId, date = new Date()) => {
  const month = getCurrentMonth(date);
  const submissionWindow = getSubmissionWindow(date);
  const entryCount = await Submission.countDocuments({ month, 'songs.2': { $exists: true } });
  const userSubmission = await Submission.exists({ month, userId, 'songs.2': { $exists: true } });
  const user = await User.findById(userId).select('role');

  if (submissionWindow.isOpen) {
    return {
      phase: 'submission-open',
      month,
      closesAt: submissionWindow.closesAt,
      opensAt: submissionWindow.startsAt,
      entrantCount: entryCount,
      hasSubmitted: Boolean(userSubmission),
      isAdmin: user?.role === 'admin',
    };
  }

  const wasReset = await TournamentReset.exists({ month });
  if (wasReset) {
    return {
      phase: 'reset',
      month,
      entrantCount: entryCount,
      isAdmin: user?.role === 'admin',
    };
  }

  const tournament = await ensureTournament(date);
  if (!tournament._id) {
    return { ...tournament, isAdmin: user?.role === 'admin' };
  }

  const [savedTournament, matches] = await Promise.all([
    Tournament.findById(tournament._id).populate('championId', 'username'),
    BattleMatch.find({ tournamentId: tournament._id, round: { $lte: tournament.currentRound } })
      .sort({ round: 1, position: 1 })
      .lean(),
  ]);
  const userVotes = await BattleVote.find({
    tournamentId: tournament._id,
    voterId: userId,
    matchId: { $in: matches.map((match) => match._id) },
  }).select('matchId').lean();
  const votedMatchIds = new Set(userVotes.map((vote) => vote.matchId.toString()));
  return {
    phase: 'bracket',
    month,
    status: savedTournament.status,
    currentRound: savedTournament.currentRound,
    entrantCount: savedTournament.participantIds.length,
    champion: savedTournament.championId
      ? { userId: savedTournament.championId._id, username: savedTournament.championId.username }
      : null,
    isAdmin: user?.role === 'admin',
    starsRevealed: savedTournament.status === 'completed',
    rounds: [...new Set(matches.map((match) => match.round))].map((round) => ({
      number: round,
      matches: matches.filter((match) => match.round === round).map((match) => ({
        id: match._id,
        position: match.position,
        player1: formatBattlePlayer(match.player1, savedTournament.status === 'completed'),
        player2: formatBattlePlayer(match.player2, savedTournament.status === 'completed'),
        status: match.status,
        winnerId: match.winnerId,
        score1: match.status === 'completed' ? match.score1 : null,
        score2: match.status === 'completed' ? match.score2 : null,
        eligibleVoterCount: match.eligibleVoterIds.length,
        votesReceived: match.votesReceived,
        hasVoted: votedMatchIds.has(match._id.toString()),
        canVote: match.status === 'voting'
          && match.eligibleVoterIds.some((id) => id.equals(userId))
          && !votedMatchIds.has(match._id.toString()),
      })),
    })),
  };
};

const submitMatchVote = async ({ matchId, voterId, ratings }) => {
  const session = await mongoose.startSession();
  let response;
  let shouldProgress = false;
  try {
    await session.withTransaction(async () => {
      const match = await BattleMatch.findById(matchId).session(session);
      if (!match) {
        response = { status: 404, message: 'Duel not found' };
        return;
      }
      if (match.status !== 'voting') {
        response = { status: 409, message: 'This duel is not accepting ratings' };
        return;
      }
      if (!match.eligibleVoterIds.some((id) => id.equals(voterId))) {
        response = { status: 403, message: 'You are not eligible to rate this duel' };
        return;
      }

      const tournament = await Tournament.findById(match.tournamentId).session(session);
      if (
        !tournament
        || tournament.status !== 'in-progress'
        || tournament.currentRound !== match.round
      ) {
        response = { status: 409, message: 'This round is not currently open for ratings' };
        return;
      }

      await BattleVote.create([{
        matchId,
        tournamentId: match.tournamentId,
        voterId,
        ratings,
      }], { session });

      const votes = await BattleVote.find({ matchId }).select('ratings').session(session).lean();
      match.votesReceived = votes.length;
      if (votes.length >= match.eligibleVoterIds.length) {
        const { scores, winnerIndex } = scoreVotes(votes, match.player1.songs, match.player2.songs);
        match.score1 = scores[0];
        match.score2 = scores[1];
        match.pointsAwarded = true;
        match.status = winnerIndex === null ? 'awaiting-admin' : 'completed';
        if (winnerIndex !== null) {
          match.winnerId = winnerIndex === 0 ? match.player1.userId : match.player2.userId;
        }
        await Promise.all([
          User.updateOne({ _id: match.player1.userId }, { $inc: { totalPoints: scores[0] } }, { session }),
          User.updateOne({ _id: match.player2.userId }, { $inc: { totalPoints: scores[1] } }, { session }),
        ]);
        shouldProgress = winnerIndex !== null;
      }
      await match.save({ session });
      response = { status: 201, message: 'Your ratings have been saved' };
    });
  } catch (error) {
    if (error.code === 11000) return { status: 409, message: 'You have already rated this duel' };
    throw error;
  } finally {
    await session.endSession();
  }

  if (response?.status === 201 && shouldProgress) {
    const match = await BattleMatch.findById(matchId);
    await progressTournament(match.tournamentId);
  }
  return response;
};

const forceMatchWinner = async ({ matchId, winnerId, adminId }) => {
  if (!mongoose.isValidObjectId(matchId) || !mongoose.isValidObjectId(winnerId)) {
    return { status: 400, message: 'Invalid duel or player' };
  }
  const session = await mongoose.startSession();
  let response;
  let tournamentId;
  try {
    await session.withTransaction(async () => {
      const match = await BattleMatch.findById(matchId).session(session);
      if (!match) {
        response = { status: 404, message: 'Duel not found' };
        return;
      }
      if (!['voting', 'awaiting-admin'].includes(match.status)) {
        response = { status: 409, message: 'This duel can no longer be changed' };
        return;
      }
      const winnerIsPlayer = match.player1.userId.equals(winnerId)
        || match.player2?.userId.equals(winnerId);
      if (!winnerIsPlayer) {
        response = { status: 400, message: 'Winner must be one of the two players' };
        return;
      }

      tournamentId = match.tournamentId;
      const votes = await BattleVote.find({ matchId }).select('ratings').session(session).lean();
      const { scores } = scoreVotes(votes, match.player1.songs, match.player2.songs);
      if (!match.pointsAwarded) {
        await Promise.all([
          User.updateOne({ _id: match.player1.userId }, { $inc: { totalPoints: scores[0] } }, { session }),
          User.updateOne({ _id: match.player2.userId }, { $inc: { totalPoints: scores[1] } }, { session }),
        ]);
        match.pointsAwarded = true;
      }
      match.votesReceived = votes.length;
      match.score1 = scores[0];
      match.score2 = scores[1];
      match.status = 'completed';
      match.winnerId = winnerId;
      match.manualWinner = true;
      match.decidedBy = adminId;
      await match.save({ session });
      response = { status: 200, message: 'Winner selected' };
    });
  } finally {
    await session.endSession();
  }

  if (response?.status === 200) await progressTournament(tournamentId);
  return response;
};

module.exports = {
  ensureTournament,
  forceMatchWinner,
  getBattleState,
  progressTournament,
  submitMatchVote,
};
