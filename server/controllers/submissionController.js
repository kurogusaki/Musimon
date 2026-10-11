const Submission = require('../models/Submission');
const jwt = require('jsonwebtoken');

exports.submitSong = async (req, res) => {
  try {
    const { songUrl } = req.body;
    const userId = req.user.userId;

    // Determine current month/year for the battle
    const date = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const currentMonth = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;

    if (!songUrl) {
      return res.status(400).json({ message: 'Please provide a song URL' });
    }

    const submission = new Submission({
      userId,
      songUrl,
      month: currentMonth,
    });

    await submission.save();
    res.status(201).json({ message: 'Song submitted successfully!', submission });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ message: 'You have already submitted a song for this month!' });
    }
    console.error('Submission Error:', error);
    res.status(500).json({ message: 'Server error during submission' });
  }
};

exports.getMySubmission = async (req, res) => {
  try {
    const userId = req.user.userId;
    const date = new Date();
    const monthNames = ["January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const currentMonth = `${monthNames[date.getMonth()]} ${date.getFullYear()}`;

    const submission = await Submission.findOne({ userId, month: currentMonth });

    if (!submission) {
      return res.status(404).json({ message: 'No submission found for this month' });
    }

    res.status(200).json(submission);
  } catch (error) {
    console.error('Fetch Submission Error:', error);
    res.status(500).json({ message: 'Server error fetching submission' });
  }
};
