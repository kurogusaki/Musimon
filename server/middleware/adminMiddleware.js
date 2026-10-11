const User = require('../models/User');

module.exports = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.userId).select('role');
    if (!user || user.role !== 'admin') {
      return res.status(403).json({ message: 'Admin access is required' });
    }

    next();
  } catch (error) {
    console.error('Admin authorization failed:', error);
    res.status(500).json({ message: 'Could not verify admin access' });
  }
};
