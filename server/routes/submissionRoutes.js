const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { submitSong, getMySubmission } = require('../controllers/submissionController');

router.post('/submit', authMiddleware, submitSong);
router.get('/my-submission', authMiddleware, getMySubmission);

module.exports = router;
