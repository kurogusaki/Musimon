const bcrypt = require('bcryptjs');
const { createHash } = require('crypto');
const User = require('../models/User');

const provisionAdmin = async () => {
  const username = process.env.ADMIN_USERNAME?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const values = [username, password];
  const configuredValues = values.filter(Boolean).length;

  if (configuredValues === 0) {
    console.warn('Admin account is not configured. Set ADMIN_USERNAME and ADMIN_PASSWORD in server/.env.');
    return;
  }
  if (configuredValues !== values.length) {
    throw new Error('Set ADMIN_USERNAME and ADMIN_PASSWORD together in server/.env');
  }
  if (username.length < 3 || password.length < 12) {
    throw new Error('Admin username must be at least 3 characters and password must be at least 12 characters');
  }

  const user = await User.findOne({ username }) || new User();
  user.username = username;
  if (!user.email) {
    const usernameHash = createHash('sha256').update(username).digest('hex');
    user.email = `admin-${usernameHash}@musimon.invalid`;
  }
  user.password = await bcrypt.hash(password, 12);
  user.role = 'admin';
  await user.save();
  console.log(`Admin account "${username}" is ready`);
};

module.exports = provisionAdmin;
