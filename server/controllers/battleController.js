const mongoose = require('mongoose');
const {
  forceMatchWinner,
  getBattleState,
  submitMatchVote,
} = require('../services/tournamentService');
const { isValidRatingSheet } = require('../utils/tournament');

exports.getCurrentBattle = async (req, res) => {
  try {
    const battle = await getBattleState(req.user.userId);
    res.status(200).json(battle);
  } catch (error) {
    console.error('Load battle failed:', error);
    res.status(500).json({ message: 'Could not load this month’s battle' });
  }
};

exports.submitVote = async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.matchId)) {
    return res.status(400).json({ message: 'Invalid duel' });
  }
  if (!isValidRatingSheet(req.body.ratings)) {
    return res.status(400).json({ message: 'Rate all 6 songs from 1 to 10' });
  }

  try {
    const result = await submitMatchVote({
      matchId: req.params.matchId,
      voterId: req.user.userId,
      ratings: req.body.ratings,
    });
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error('Save duel ratings failed:', error);
    res.status(500).json({ message: 'Could not save your ratings' });
  }
};

exports.forceWinner = async (req, res) => {
  try {
    const result = await forceMatchWinner({
      matchId: req.params.matchId,
      winnerId: req.body.winnerId,
      adminId: req.user.userId,
    });
    res.status(result.status).json({ message: result.message });
  } catch (error) {
    console.error('Admin winner selection failed:', error);
    res.status(500).json({ message: 'Could not set the duel winner' });
  }
};
