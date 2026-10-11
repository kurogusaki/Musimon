const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  songUrl: {
    type: String,
    required: [true, 'A song link is required'],
    trim: true,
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

// Ensure a user can only submit one song per month
submissionSchema.index({ userId: 1, month: 1 }, { unique: true });

module.exports = mongoose.model('Submission', submissionSchema);
