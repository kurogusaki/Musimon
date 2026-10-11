const mongoose = require('mongoose');

const playerSnapshotSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
  songs: {
    type: [{
      songUrl: { type: String, required: true },
      isStar: { type: Boolean, default: false },
    }],
    required: true,
    validate: (songs) => songs.length === 3,
  },
}, { _id: false });

const battleMatchSchema = new mongoose.Schema({
  tournamentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament',
    required: true,
  },
  round: {
    type: Number,
    required: true,
  },
  position: {
    type: Number,
    required: true,
  },
  player1: {
    type: playerSnapshotSchema,
    required: true,
  },
  player2: {
    type: playerSnapshotSchema,
    default: null,
  },
  eligibleVoterIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  status: {
    type: String,
    enum: ['voting', 'completed', 'awaiting-admin', 'bye'],
    required: true,
  },
  winnerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  score1: {
    type: Number,
    default: 0,
  },
  score2: {
    type: Number,
    default: 0,
  },
  votesReceived: {
    type: Number,
    default: 0,
  },
  manualWinner: {
    type: Boolean,
    default: false,
  },
  pointsAwarded: {
    type: Boolean,
    default: false,
  },
  decidedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
}, { timestamps: true });

battleMatchSchema.index({ tournamentId: 1, round: 1, position: 1 }, { unique: true });

module.exports = mongoose.model('BattleMatch', battleMatchSchema);
