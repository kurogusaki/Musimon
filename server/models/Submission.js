const mongoose = require('mongoose');

const songSchema = new mongoose.Schema({
  songUrl: {
    type: String,
    required: [true, 'A song link is required'],
    trim: true,
  },
  isStar: {
    type: Boolean,
    default: false,
  },
}, { _id: false });

const submissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  songUrl: {
    type: String,
    trim: true,
  },
  songs: {
    type: [songSchema],
    default: [],
  },
  month: {
    type: String,
    required: [true, 'Month is required'], // e.g., "October 2026"
  },
  submittedAt: {
    type: Date,
    default: Date.now,
  },
}, { timestamps: true });

// Keep one monthly entry per user; each entry contains all three songs.
submissionSchema.index({ userId: 1, month: 1 }, { unique: true });
submissionSchema.index({ userId: 1, submittedAt: -1 });

module.exports = mongoose.model('Submission', submissionSchema);
