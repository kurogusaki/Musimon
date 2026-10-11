const {
  chooseWinner,
  createLobby,
  getLobby,
  joinLobby,
  startSubmissions,
  submitRatings,
  submitSong,
  voteKick,
} = require('../services/customLobbyService');

const sendResult = (res, result) => {
  if (result.lobby) return res.status(result.status).json(result.lobby);
  return res.status(result.status).json({ message: result.message });
};

exports.create = async (req, res) => {
  try {
    sendResult(res, await createLobby(req.user.userId));
  } catch (error) {
    console.error('Create custom battle lobby failed:', error);
    res.status(500).json({ message: 'Could not create a lobby. Please try again.' });
  }
};

exports.join = async (req, res) => {
  try {
    sendResult(res, await joinLobby(req.params.code, req.user.userId));
  } catch (error) {
    console.error('Join custom battle lobby failed:', error);
    res.status(500).json({ message: 'Could not join this lobby. Please try again.' });
  }
};

exports.get = async (req, res) => {
  try {
    sendResult(res, await getLobby(req.params.code, req.user.userId));
  } catch (error) {
    console.error('Load custom battle lobby failed:', error);
    res.status(500).json({ message: 'Could not load this lobby. Please try again.' });
  }
};

exports.start = async (req, res) => {
  try {
    sendResult(res, await startSubmissions(req.params.code, req.user.userId));
  } catch (error) {
    console.error('Start custom battle submissions failed:', error);
    res.status(500).json({ message: 'Could not start this lobby. Please try again.' });
  }
};

exports.submitSong = async (req, res) => {
  try {
    sendResult(res, await submitSong(req.params.code, req.user.userId, req.body.songUrl));
  } catch (error) {
    console.error('Submit custom battle song failed:', error);
    res.status(500).json({ message: 'Could not save your song. Please try again.' });
  }
};

exports.voteKick = async (req, res) => {
  try {
    sendResult(res, await voteKick(req.params.code, req.params.targetId, req.user.userId));
  } catch (error) {
    console.error('Vote-kick custom battle player failed:', error);
    res.status(500).json({ message: 'Could not record the vote. Please try again.' });
  }
};

exports.rate = async (req, res) => {
  try {
    sendResult(res, await submitRatings(
      req.params.code,
      req.params.matchId,
      req.user.userId,
      req.body.ratings
    ));
  } catch (error) {
    console.error('Rate custom battle duel failed:', error);
    res.status(500).json({ message: 'Could not save your ratings. Please try again.' });
  }
};

exports.pickWinner = async (req, res) => {
  try {
    sendResult(res, await chooseWinner(
      req.params.code,
      req.params.matchId,
      req.body.winnerId,
      req.user.userId
    ));
  } catch (error) {
    console.error('Choose custom battle tie winner failed:', error);
    res.status(500).json({ message: 'Could not decide this duel. Please try again.' });
  }
};
