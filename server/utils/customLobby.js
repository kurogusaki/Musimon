const hasSongSubmission = (participant) => (
  typeof participant.songUrl === 'string' && participant.songUrl.trim().length > 0
);

const getRequiredKickVotes = (participantCount) => Math.floor((participantCount - 1) / 2) + 1;

const upsertLobbyRating = (votes, voterId, ratings) => {
  const existingVote = votes.find((vote) => vote.voterId.toString() === voterId.toString());
  if (existingVote) {
    existingVote.ratings = ratings;
    return false;
  }

  votes.push({ voterId, ratings });
  return true;
};

module.exports = {
  getRequiredKickVotes,
  hasSongSubmission,
  upsertLobbyRating,
};
