const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createFirstRound,
  formatBattlePlayer,
  getCurrentMonth,
  getSubmissionWindow,
  isValidRatingSheet,
  scoreVotes,
} = require('../utils/tournament');

test('submission window is the first seven UTC days of the month', () => {
  assert.equal(getSubmissionWindow(new Date('2026-10-07T23:59:59.999Z')).isOpen, true);
  assert.equal(getSubmissionWindow(new Date('2026-10-08T00:00:00.000Z')).isOpen, false);
  assert.equal(getCurrentMonth(new Date('2026-10-08T00:00:00.000Z')), 'October 2026');
});

test('random first round pairs every entrant once and pads with a bye', () => {
  const entrants = ['a', 'b', 'c', 'd', 'e'];
  const pairings = createFirstRound(entrants, () => 0);
  const pairedEntrants = pairings.flat().filter(Boolean);
  const byes = pairings.flat().filter((player) => player === null);

  assert.equal(pairings.length, 4);
  assert.equal(byes.length, 3);
  assert.deepEqual(pairedEntrants.sort(), entrants.sort());
});

test('ratings require six whole numbers between one and ten', () => {
  assert.equal(isValidRatingSheet([1, 2, 3, 4, 5, 10]), true);
  assert.equal(isValidRatingSheet([1, 2, 3, 4, 5]), false);
  assert.equal(isValidRatingSheet([1, 2, 3, 4, 5, 11]), false);
  assert.equal(isValidRatingSheet([1, 2, 3, 4, 5, 5.5]), false);
});

test('star-song score is tripled', () => {
  const player1Songs = [{ isStar: false }, { isStar: true }, { isStar: false }];
  const player2Songs = [{ isStar: false }, { isStar: false }, { isStar: true }];
  const votes = [
    { ratings: [1, 2, 3, 4, 5, 6] },
    { ratings: [1, 2, 3, 4, 5, 6] },
  ];

  assert.deepEqual(scoreVotes(votes, player1Songs, player2Songs), {
    scores: [20, 54],
    winnerIndex: 1,
  });
});

test('star song details remain hidden until the tournament is complete', () => {
  const player = {
    userId: 'player-1',
    username: 'Player One',
    songs: [
      { songUrl: 'https://example.com/one', isStar: false },
      { songUrl: 'https://example.com/two', isStar: true },
      { songUrl: 'https://example.com/three', isStar: false },
    ],
  };

  assert.deepEqual(
    formatBattlePlayer(player, false).songs,
    player.songs.map(({ songUrl }) => ({ songUrl }))
  );
  assert.deepEqual(
    formatBattlePlayer(player, true).songs,
    player.songs.map(({ songUrl, isStar }) => ({ songUrl, isStar }))
  );
});

test('equal weighted scores require the admin to decide the duel', () => {
  const songs = [{ isStar: false }, { isStar: false }, { isStar: false }];
  const result = scoreVotes([{ ratings: [5, 5, 5, 5, 5, 5] }], songs, songs);
  assert.deepEqual(result, { scores: [15, 15], winnerIndex: null });
});
