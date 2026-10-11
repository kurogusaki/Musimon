const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('username role');
    if (!user) {
      return res.status(401).json({ message: 'User account no longer exists' });
    }

    res.status(200).json({
      user: { id: user._id, username: user.username, isAdmin: user.role === 'admin' },
    });
  } catch (error) {
    console.error('CURRENT USER LOOKUP FAILED:', error);
    res.status(500).json({ message: 'Unable to validate session' });
  }
};

exports.signup = async (req, res) => {
  try {
    const { username: rawUsername, email, password } = req.body;
    if (
      typeof rawUsername !== 'string'
      || !rawUsername.trim()
      || typeof email !== 'string'
      || typeof password !== 'string'
    ) {
      return res.status(400).json({ message: 'Username, email, and password are required' });
    }

    const username = rawUsername.trim().toLowerCase();
    const existingUser = await User.findOne({
      $or: [
        { email },
        { username: { $regex: `^${escapeRegex(username)}$`, $options: 'i' } },
      ],
    });
    if (existingUser) {
      return res.status(409).json({ message: 'Username or email already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newUser = new User({
      username,
      email,
      password: hashedPassword,
    });

    const savedUser = await newUser.save();

    const token = jwt.sign({ userId: savedUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(201).json({
      token,
      user: { id: savedUser._id, username: savedUser.username, isAdmin: false }
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Username or email already exists' });
    }

    console.error('!!! SIGNUP CRASH !!!');
    console.error('Error:', error);
    res.status(500).json({ message: 'Server error during signup', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { password } = req.body;
    const { username: rawUsername } = req.body;
    if (typeof rawUsername !== 'string' || !rawUsername.trim() || typeof password !== 'string') {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const username = rawUsername.trim();
    const user = await User.findOne({
      username: { $regex: `^${escapeRegex(username)}$`, $options: 'i' },
    });
    if (!user) return res.status(400).json({ message: 'Invalid username or password' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid username or password' });

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '30d' });

    res.status(200).json({
      token,
      user: { id: user._id, username: user.username, isAdmin: user.role === 'admin' }
    });
  } catch (error) {
    console.error('LOGIN CRASH:', error);
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
};
