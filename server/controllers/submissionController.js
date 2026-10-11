const Submission = require('../models/Submission');
const { getCurrentMonth, getSubmissionWindow } = require('../utils/tournament');

const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === 'http:' || url.protocol === 'https:';
  } catch {
    return false;
  }
};

exports.submitSong = async (req, res) => {
  const submissionWindow = getSubmissionWindow();
  if (!submissionWindow.isOpen) {
    return res.status(403).json({
      message: `Song submissions are closed. The next window opens ${new Date(
        submissionWindow.startsAt.getFullYear(),
        submissionWindow.startsAt.getMonth() + 1,
        1
      ).toLocaleDateString()}.`,
    });
  }

  const { songs, starSongIndex } = req.body;
  if (
    !Array.isArray(songs)
    || songs.length !== 3
    || songs.some((songUrl) => typeof songUrl !== 'string' || !isHttpUrl(songUrl.trim()))
  ) {
    return res.status(400).json({ message: 'Please provide valid links for all 3 songs' });
  }

  if (!Number.isInteger(starSongIndex) || starSongIndex < 0 || starSongIndex > 2) {
    return res.status(400).json({ message: 'Please choose one Star song' });
  }

  try {
    const currentMonth = getCurrentMonth();
    const savedSubmission = await Submission.findOneAndUpdate(
      { userId: req.user.userId, month: currentMonth },
      {
        $set: {
          songs: songs.map((songUrl, index) => ({
            songUrl: songUrl.trim(),
            isStar: index === starSongIndex,
          })),
          submittedAt: new Date(),
        },
        $unset: { songUrl: 1 },
        $setOnInsert: { userId: req.user.userId, month: currentMonth },
      },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    res.status(200).json({
      message: 'Your 3 songs have been saved',
      submission: savedSubmission,
    });
  } catch (error) {
    console.error('Submission Error:', error);
    res.status(500).json({ message: 'Could not save your songs. Please try again.' });
  }
};

exports.getMySubmission = async (req, res) => {
  try {
    const userId = req.user.userId;
    const currentMonth = getCurrentMonth();
    const submission = await Submission.findOne({ userId, month: currentMonth }).lean();

    if (!submission) {
      return res.status(404).json({ message: 'No submission found for this month' });
    }

    const songs = submission.songs?.length
      ? submission.songs
      : submission.songUrl
        ? [{ songUrl: submission.songUrl, isStar: false }]
        : [];

    res.status(200).json({
      _id: submission._id,
      month: submission.month,
      songs,
    });
  } catch (error) {
    console.error('Fetch Submission Error:', error);
    res.status(500).json({ message: 'Server error fetching submission' });
  }
};
