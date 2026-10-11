const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  username: {
    type: String,
    required: true,
  },
  songUrl: {
    type: String,
    trim: true,
    default: undefined,
  },
}, { _id: false });

const kickVoteSchema = new mongoose.Schema({
  targetId: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
  },
  voterIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
}, { _id: false });

const voteSchema = new mongoose.Schema({
  voterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ratings: {
    type: [Number],
    required: true,
    validate: (ratings) => ratings.length === 2
      && ratings.every((rating) => Number.isInteger(rating) && rating >= 1 && rating <= 10),
  },
}, { _id: false });

const matchSchema = new mongoose.Schema({
  round: { type: Number, required: true },
  position: { type: Number, required: true },
  player1Id: { type: mongoose.Schema.Types.ObjectId, required: true },
  player2Id: { type: mongoose.Schema.Types.ObjectId, default: null },
  status: {
    type: String,
    enum: ['voting', 'awaiting-host', 'completed', 'bye'],
    required: true,
  },
  votes: { type: [voteSchema], default: [] },
  score1: { type: Number, default: 0 },
  score2: { type: Number, default: 0 },
  winnerId: { type: mongoose.Schema.Types.ObjectId },
}, { _id: true });

const customLobbySchema = new mongoose.Schema({
  code: {
    type: String,
    required: true,
    unique: true,
    match: /^\d{4}$/,
  },
  hostId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  status: {
    type: String,
    enum: ['waiting', 'submitting', 'building', 'in-progress', 'completed'],
    default: 'waiting',
  },
  currentRound: {
    type: Number,
    default: 0,
  },
  participants: {
    type: [participantSchema],
    default: [],
    validate: (participants) => participants.length >= 1,
  },
  kickedUserIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  kickVotes: {
    type: [kickVoteSchema],
    default: [],
  },
  matches: {
    type: [matchSchema],
    default: [],
  },
  championId: {
    type: mongoose.Schema.Types.ObjectId,
  },
}, { timestamps: true });

customLobbySchema.index({ 'participants.userId': 1, updatedAt: -1 });

module.exports = mongoose.model('CustomLobby', customLobbySchema);
