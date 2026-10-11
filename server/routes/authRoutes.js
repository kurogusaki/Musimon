const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/authMiddleware');
const { getCurrentUser, signup, login } = require('../controllers/authController');

router.get('/me', authMiddleware, getCurrentUser);
router.post('/signup', signup);
router.post('/login', login);

module.exports = router;
