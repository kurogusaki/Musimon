const mongoose = require('mongoose');

const battleVoteSchema = new mongoose.Schema({
  matchId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'BattleMatch',
    required: true,
  },
  tournamentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Tournament',
    required: true,
  },
  voterId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  ratings: {
    type: [Number],
    required: true,
    validate: (ratings) => ratings.length === 6
      && ratings.every((rating) => Number.isInteger(rating) && rating >= 1 && rating <= 10),
  },
}, { timestamps: true });

battleVoteSchema.index({ matchId: 1 });
battleVoteSchema.index({ matchId: 1, voterId: 1 }, { unique: true });

module.exports = mongoose.model('BattleVote', battleVoteSchema);
