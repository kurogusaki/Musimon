const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const provisionAdmin = require('./services/adminProvisioning');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
let databaseInitialization;

// Middleware
app.use(cors());
app.use(express.json());

const initializeDatabase = () => {
  if (!databaseInitialization) {
    databaseInitialization = (async () => {
      if (!process.env.MONGODB_URI) {
        throw new Error('MONGODB_URI is not configured');
      }

      if (!process.env.JWT_SECRET) {
        throw new Error('JWT_SECRET is not configured');
      }

      await mongoose.connect(process.env.MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        family: 4,
      });
      console.log('Successfully connected to MongoDB Atlas');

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
    })().catch((error) => {
      databaseInitialization = undefined;
      throw error;
    });
  }

  return databaseInitialization;
};

app.use((req, res, next) => {
  initializeDatabase().then(() => next()).catch(next);
});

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

app.use((error, req, res, next) => {
  console.error('API request failed:', error);
  if (res.headersSent) {
    return next(error);
  }
  res.status(500).json({ message: 'Server error' });
});

if (require.main === module) {
  initializeDatabase()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
      });
    })
    .catch((error) => {
      console.error('Server startup failed:', error);
      process.exitCode = 1;
    });
}

module.exports = app;
