import axios from 'axios';

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://127.0.0.1:5000/api',
});

API.interceptors.request.use((req) => {
  const token = localStorage.getItem('token');
  if (token) {
    req.headers.Authorization = `Bearer ${token}`;
  }
  return req;
});

export const signup = (formData) => API.post('/auth/signup', formData);
export const login = (formData) => API.post('/auth/login', formData);
export const getCurrentUser = () => API.get('/auth/me');
export const getCurrentBattle = () => API.get('/battles/current');
export const submitBattleVote = (matchId, ratings) => API.post(`/battles/${matchId}/votes`, { ratings });
export const chooseBattleWinner = (matchId, winnerId) => API.put(`/battles/${matchId}/winner`, { winnerId });
export const createCustomLobby = () => API.post('/custom-battles');
export const joinCustomLobby = (code) => API.post(`/custom-battles/${code}/join`);
export const getCustomLobby = (code) => API.get(`/custom-battles/${code}`);
export const startCustomLobby = (code) => API.post(`/custom-battles/${code}/start`);
export const submitCustomSong = (code, songUrl) => API.post(`/custom-battles/${code}/song`, { songUrl });
export const voteKickCustomPlayer = (code, targetId) => (
  API.post(`/custom-battles/${code}/kick-votes/${targetId}`)
);
export const rateCustomMatch = (code, matchId, ratings) => (
  API.post(`/custom-battles/${code}/matches/${matchId}/ratings`, { ratings })
);
export const chooseCustomWinner = (code, matchId, winnerId) => (
  API.post(`/custom-battles/${code}/matches/${matchId}/winner`, { winnerId })
);
export const getLeaderboard = () => API.get('/stats/leaderboard');
export const getMyStats = () => API.get('/stats/me');
export const updateAccount = (changes) => API.put('/stats/account', changes);
export const resetLeaderboard = () => API.delete('/stats/leaderboard');
export const logout = () => {
  localStorage.removeItem('token');
};

export const submitSongs = (songs, starSongIndex) => API.post('/songs/submit', { songs, starSongIndex });
export const getMySubmission = () => API.get('/songs/my-submission');
