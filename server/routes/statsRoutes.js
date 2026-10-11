const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const {
  getLeaderboard,
  getMyStats,
  resetLeaderboard,
  updateAccount,
} = require('../controllers/statsController');

const router = express.Router();

router.get('/leaderboard', getLeaderboard);
router.get('/me', authMiddleware, getMyStats);
router.put('/account', authMiddleware, updateAccount);
router.delete('/leaderboard', authMiddleware, adminMiddleware, resetLeaderboard);

module.exports = router;
