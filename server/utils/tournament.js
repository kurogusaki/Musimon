const getCurrentMonth = (date = new Date()) => {
  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  return `${monthNames[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
};

const getSubmissionWindow = (date = new Date()) => {
  const startsAt = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
  const closesAt = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 8));
  return {
    startsAt,
    closesAt,
    isOpen: date >= startsAt && date < closesAt,
  };
};

const createFirstRound = (participants, random = Math.random) => {
  const shuffled = [...participants];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }

  let bracketSize = 1;
  while (bracketSize < shuffled.length) bracketSize *= 2;
  while (shuffled.length < bracketSize) shuffled.push(null);

  const pairings = [];
  for (let index = 0; index < shuffled.length; index += 2) {
    pairings.push([shuffled[index], shuffled[index + 1]]);
  }
  return pairings;
};

const isValidRatingSheet = (ratings) => (
  Array.isArray(ratings)
  && ratings.length === 6
  && ratings.every((rating) => Number.isInteger(rating) && rating >= 1 && rating <= 10)
);

const formatBattlePlayer = (player, revealStars) => {
  if (!player) return null;
  return {
    userId: player.userId,
    username: player.username,
    songs: player.songs.map((song) => ({
      songUrl: song.songUrl,
      ...(revealStars ? { isStar: Boolean(song.isStar) } : {}),
    })),
  };
};

const scoreVotes = (votes, player1Songs, player2Songs) => {
  const scores = [0, 0];
  for (const vote of votes) {
    for (let index = 0; index < 3; index += 1) {
      scores[0] += vote.ratings[index] * (player1Songs[index].isStar ? 3 : 1);
      scores[1] += vote.ratings[index + 3] * (player2Songs[index].isStar ? 3 : 1);
    }
  }
  return {
    scores,
    winnerIndex: scores[0] === scores[1] ? null : scores[0] > scores[1] ? 0 : 1,
  };
};

module.exports = {
  createFirstRound,
  formatBattlePlayer,
  getCurrentMonth,
  getSubmissionWindow,
  isValidRatingSheet,
  scoreVotes,
};
