import React, { useEffect, useState } from 'react';
import { getMySubmission, submitSongs } from '../api/auth';
import './SubmissionPage.css';

const emptySongs = ['', '', ''];

const SubmissionPage = () => {
  const [songs, setSongs] = useState(emptySongs);
  const [starSongIndex, setStarSongIndex] = useState('');
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const checkExistingSubmission = async () => {
      try {
        const { data } = await getMySubmission();
        setSubmission(data);
        const savedSongs = data.songs.map((song) => song.songUrl);
        setSongs([...savedSongs, ...emptySongs].slice(0, 3));
        const savedStarIndex = data.songs.findIndex((song) => song.isStar);
        setStarSongIndex(savedStarIndex === -1 ? '' : String(savedStarIndex));
      } catch (error) {
        if (error.response?.status !== 404) {
          console.error('Error checking submission:', error);
          setMessage({
            type: 'error',
            text: error.response?.data?.message || 'Could not load your song. Please try again.',
          });
        }
      } finally {
        setLoading(false);
      }
    };

    checkExistingSubmission();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitLoading(true);
    setMessage({ type: '', text: '' });

    try {
      const { data } = await submitSongs(songs, Number(starSongIndex));
      setSubmission(data.submission);
      setSongs(data.submission.songs.map((song) => song.songUrl));
      setStarSongIndex(String(data.submission.songs.findIndex((song) => song.isStar)));
      setMessage({ type: 'success', text: 'Your 3 songs have been saved for this month.' });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Could not submit your song. Please try again.',
      });
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <main className="submission-page">
      <section className="submission-intro">
        <p className="eyebrow">YOUR PICK FOR THIS MONTH</p>
        <h1>Choose your three songs.</h1>
        <p className="submission-lead">
          Share three songs for this month, then choose one as your Star song.
        </p>
        <div className="submission-note">
          <span className="submission-note-number">1–3</span>
          <p>Add a link for each of your three song picks.</p>
        </div>
        <div className="submission-note">
          <span className="submission-note-number">★</span>
          <p>Mark one song as your Star song to earn 3× points on that pick.</p>
        </div>
      </section>

      <section className="submission-form-area" aria-labelledby="submission-heading">
        <div className="submission-heading">
          <p className="eyebrow">THE MONTHLY PLAYLIST</p>
          <h2 id="submission-heading">Your 3 songs</h2>
        </div>

        {loading ? (
          <p className="submission-loading" role="status">Loading your songs...</p>
        ) : (
          <form onSubmit={handleSubmit} className="submission-form">
            {songs.map((songUrl, index) => (
              <div className="song-entry" key={index}>
                <div className="input-group">
                  <label htmlFor={`song-url-${index}`}>Song {index + 1} link</label>
                  <input
                    id={`song-url-${index}`}
                    type="url"
                    value={songUrl}
                    onChange={(event) => {
                      const updatedSongs = [...songs];
                      updatedSongs[index] = event.target.value;
                      setSongs(updatedSongs);
                    }}
                    className="text-input"
                    placeholder="https://open.spotify.com/track/..."
                    required
                  />
                </div>
                <button
                  type="button"
                  className={`star-toggle${starSongIndex === String(index) ? ' selected' : ''}`}
                  aria-label={`Set song ${index + 1} as Star song`}
                  aria-pressed={starSongIndex === String(index)}
                  title={`Set song ${index + 1} as Star song`}
                  onClick={() => setStarSongIndex(String(index))}
                >
                  <span aria-hidden="true">{starSongIndex === String(index) ? '★' : '☆'}</span>
                </button>
              </div>
            ))}
            <button type="submit" className="button-primary submit-song-button" disabled={submitLoading}>
              {submitLoading ? 'Saving your songs...' : submission ? 'Save changes' : 'Submit 3 songs'}
            </button>
            <p className="star-points-note">
              Your Star song is worth 3× points. Choose carefully!
            </p>
          </form>
        )}

        {message.text && (
          <div className={`status-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
            {message.text}
          </div>
        )}
      </section>
    </main>
  );
};

export default SubmissionPage;
