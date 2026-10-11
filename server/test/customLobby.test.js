const test = require('node:test');
const assert = require('node:assert/strict');
const {
  getRequiredKickVotes,
  hasSongSubmission,
  upsertLobbyRating,
} = require('../utils/customLobby');

test('custom lobby treats absent and blank song links as unsubmitted', () => {
  assert.equal(hasSongSubmission({}), false);
  assert.equal(hasSongSubmission({ songUrl: null }), false);
  assert.equal(hasSongSubmission({ songUrl: '   ' }), false);
  assert.equal(hasSongSubmission({ songUrl: 'https://example.com/song' }), true);
});

test('custom lobby requires a strict majority of all other players to kick', () => {
  assert.equal(getRequiredKickVotes(3), 2);
  assert.equal(getRequiredKickVotes(4), 2);
  assert.equal(getRequiredKickVotes(5), 3);
});

test('custom lobby lets a voter replace their rating without creating a duplicate vote', () => {
  const votes = [{ voterId: 'voter-1', ratings: [3, 8] }];

  assert.equal(upsertLobbyRating(votes, 'voter-1', [9, 2]), false);
  assert.deepEqual(votes, [{ voterId: 'voter-1', ratings: [9, 2] }]);

  assert.equal(upsertLobbyRating(votes, 'voter-2', [4, 5]), true);
  assert.deepEqual(votes, [
    { voterId: 'voter-1', ratings: [9, 2] },
    { voterId: 'voter-2', ratings: [4, 5] },
  ]);
});
