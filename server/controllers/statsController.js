const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const BattleMatch = require('../models/BattleMatch');
const BattleVote = require('../models/BattleVote');
const Submission = require('../models/Submission');
const Tournament = require('../models/Tournament');
const TournamentReset = require('../models/TournamentReset');
const User = require('../models/User');
const { getCurrentMonth } = require('../utils/tournament');

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ wins: { $gt: 0 } })
      .select('username wins totalPoints')
      .sort({ wins: -1, totalPoints: -1, username: 1 })
      .limit(50)
      .lean();

    res.status(200).json({ leaderboard: users });
  } catch (error) {
    console.error('LEADERBOARD LOOKUP FAILED:', error);
    res.status(500).json({ message: 'Could not load the leaderboard' });
  }
};

exports.getMyStats = async (req, res) => {
  try {
    const [user, submissions] = await Promise.all([
      User.findById(req.user.userId).select('username wins totalPoints').lean(),
      Submission.find({ userId: req.user.userId })
        .select('month songs songUrl submittedAt')
        .sort({ submittedAt: -1 })
        .lean(),
    ]);

    if (!user) {
      return res.status(404).json({ message: 'User account no longer exists' });
    }

    res.status(200).json({
      user,
      submissions: submissions.map((submission) => ({
        ...submission,
        songs: submission.songs?.length
          ? submission.songs
          : submission.songUrl
            ? [{ songUrl: submission.songUrl, isStar: false }]
            : [],
      })),
    });
  } catch (error) {
    console.error('PERSONAL STATS LOOKUP FAILED:', error);
    res.status(500).json({ message: 'Could not load your stats' });
  }
};

exports.updateAccount = async (req, res) => {
  const { currentPassword, username: rawUsername, newPassword } = req.body;
  if (
    typeof currentPassword !== 'string'
    || !currentPassword
    || (rawUsername !== undefined && typeof rawUsername !== 'string')
    || (newPassword !== undefined && typeof newPassword !== 'string')
  ) {
    return res.status(400).json({ message: 'Enter your current password and valid account changes' });
  }

  const username = rawUsername?.trim().toLowerCase();
  if (username !== undefined && username.length < 3) {
    return res.status(400).json({ message: 'Username must be at least 3 characters' });
  }
  if (newPassword !== undefined && newPassword.length < 6) {
    return res.status(400).json({ message: 'New password must be at least 6 characters' });
  }
  if (!username && !newPassword) {
    return res.status(400).json({ message: 'Enter a new username or password' });
  }

  try {
    const user = await User.findById(req.user.userId);
    if (!user) {
      return res.status(404).json({ message: 'User account no longer exists' });
    }

    const passwordMatches = await bcrypt.compare(currentPassword, user.password);
    if (!passwordMatches) {
      return res.status(401).json({ message: 'Your current password is incorrect' });
    }

    if (username && username !== user.username) {
      const existingUser = await User.findOne({
        username: { $regex: `^${escapeRegex(username)}$`, $options: 'i' },
        _id: { $ne: user._id },
      }).select('_id').lean();
      if (existingUser) {
        return res.status(409).json({ message: 'That username is already taken' });
      }
      user.username = username;
    }

    if (newPassword) {
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();
    res.status(200).json({
      message: 'Your account has been updated',
      user: { id: user._id, username: user.username, isAdmin: user.role === 'admin' },
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'That username is already taken' });
    }

    console.error('ACCOUNT UPDATE FAILED:', error);
    res.status(500).json({ message: 'Could not update your account' });
  }
};

exports.resetLeaderboard = async (req, res) => {
  const session = await mongoose.startSession();
  let resetCounts;

  try {
    await session.withTransaction(async () => {
      const votes = await BattleVote.deleteMany({}, { session });
      const matches = await BattleMatch.deleteMany({}, { session });
      const tournaments = await Tournament.deleteMany({}, { session });
      const users = await User.updateMany(
        {},
        { $set: { wins: 0, totalPoints: 0 } },
        { session }
      );
      await TournamentReset.updateOne(
        { month: getCurrentMonth() },
        { $set: { resetAt: new Date() } },
        { upsert: true, session }
      );
      resetCounts = {
        votes: votes.deletedCount,
        matches: matches.deletedCount,
        tournaments: tournaments.deletedCount,
        players: users.modifiedCount,
      };
    });
    res.status(200).json({
      message: 'The leaderboard and tournament records have been reset. Song submissions were kept.',
      resetCounts,
    });
  } catch (error) {
    console.error('LEADERBOARD RESET FAILED:', error);
    res.status(500).json({ message: 'Could not reset the leaderboard. No changes were saved.' });
  } finally {
    await session.endSession();
  }
};
