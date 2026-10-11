const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const { getLeaderboard, getMyStats, updateAccount } = require('../controllers/statsController');

const router = express.Router();

router.get('/leaderboard', getLeaderboard);
router.get('/me', authMiddleware, getMyStats);
router.put('/account', authMiddleware, updateAccount);

module.exports = router;
