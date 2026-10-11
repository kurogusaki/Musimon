const mongoose = require('mongoose');

const tournamentResetSchema = new mongoose.Schema({
  month: {
    type: String,
    required: true,
    unique: true,
  },
  resetAt: {
    type: Date,
    required: true,
  },
});

module.exports = mongoose.model('TournamentReset', tournamentResetSchema);
