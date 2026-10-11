const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const adminMiddleware = require('../middleware/adminMiddleware');
const { forceWinner, getCurrentBattle, submitVote } = require('../controllers/battleController');

const router = express.Router();

router.use(authMiddleware);
router.get('/current', getCurrentBattle);
router.post('/:matchId/votes', submitVote);
router.put('/:matchId/winner', adminMiddleware, forceWinner);

module.exports = router;
