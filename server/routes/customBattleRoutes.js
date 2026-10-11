const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const {
  create,
  get,
  join,
  pickWinner,
  rate,
  start,
  submitSong,
  voteKick,
} = require('../controllers/customLobbyController');

const router = express.Router();

router.use(authMiddleware);
router.post('/', create);
router.post('/:code/join', join);
router.get('/:code', get);
router.post('/:code/start', start);
router.post('/:code/song', submitSong);
router.post('/:code/kick-votes/:targetId', voteKick);
router.post('/:code/matches/:matchId/ratings', rate);
router.post('/:code/matches/:matchId/winner', pickWinner);

module.exports = router;
