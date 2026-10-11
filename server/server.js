const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const provisionAdmin = require('./services/adminProvisioning');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/songs', require('./routes/submissionRoutes'));
app.use('/api/battles', require('./routes/battleRoutes'));
app.use('/api/custom-battles', require('./routes/customBattleRoutes'));
app.use('/api/stats', require('./routes/statsRoutes'));

// Basic Route
app.get('/', (req, res) => {
  res.send('Musimon API is running...');
});

const startServer = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not configured');
  }

  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not configured');
  }

  await mongoose.connect(process.env.MONGODB_URI, {
    serverSelectionTimeoutMS: 5000,
    family: 4, // Force IPv4 to avoid Windows IPv6 "ghost" connections
  });
  console.log('✅ Successfully connected to MongoDB Atlas');
  for (const modelName of [
    'User',
    'Submission',
    'Tournament',
    'BattleMatch',
    'BattleVote',
    'TournamentReset',
    'CustomLobby',
  ]) {
    await mongoose.model(modelName).init();
  }
  await provisionAdmin();

  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
};

startServer().catch((error) => {
  console.error('❌ Server startup failed:', error);
  process.exitCode = 1;
});
