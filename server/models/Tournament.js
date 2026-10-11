const mongoose = require('mongoose');

const tournamentSchema = new mongoose.Schema({
  month: {
    type: String,
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['building', 'in-progress', 'completed', 'no-entrants', 'awaiting-entrants'],
    default: 'building',
  },
  currentRound: {
    type: Number,
    default: 1,
  },
  participantIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  }],
  championId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  completedAt: Date,
}, { timestamps: true });

module.exports = mongoose.model('Tournament', tournamentSchema);
