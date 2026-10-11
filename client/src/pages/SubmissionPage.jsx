import React, { useEffect, useState } from 'react';
import { getMySubmission, submitSong } from '../api/auth';
import './SubmissionPage.css';

const SubmissionPage = () => {
  const [songUrl, setSongUrl] = useState('');
  const [submission, setSubmission] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    const checkExistingSubmission = async () => {
      try {
        const { data } = await getMySubmission();
        setSubmission(data);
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
      const { data } = await submitSong(songUrl);
      setSubmission(data.submission);
      setMessage({ type: 'success', text: 'Your song has been added for this month.' });
      setSongUrl('');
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
        <h1>Put a song in the running.</h1>
        <p className="submission-lead">
          Add a link to a song you love. Your friends will listen and decide which track wins the month.
        </p>
        <div className="submission-note">
          <span className="submission-note-number">01</span>
          <p>Paste a link from Spotify, YouTube, or another music service.</p>
        </div>
        <div className="submission-note">
          <span className="submission-note-number">02</span>
          <p>Submit one song, then share the battle with your friends.</p>
        </div>
      </section>

      <section className="submission-form-area" aria-labelledby="submission-heading">
        <div className="submission-heading">
          <p className="eyebrow">THE MONTHLY PLAYLIST</p>
          <h2 id="submission-heading">Your song</h2>
        </div>

        {loading ? (
          <p className="submission-loading" role="status">Loading your submission...</p>
        ) : submission ? (
          <div className="submitted-state">
            <p className="submission-status-label">YOUR SONG IS IN</p>
            <h3>Thanks for your pick.</h3>
            <p className="status-text">Your song is on the list for {submission.month}.</p>
            <a className="song-link" href={submission.songUrl} target="_blank" rel="noopener noreferrer">
              Open your song <span aria-hidden="true">↗</span>
            </a>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="submission-form">
            <div className="input-group">
              <label htmlFor="song-url">Song link</label>
              <input
                id="song-url"
                type="url"
                value={songUrl}
                onChange={(event) => setSongUrl(event.target.value)}
                className="sp-input"
                placeholder="https://open.spotify.com/track/..."
                required
              />
              <span className="input-hint">Paste a link to the song you want to share.</span>
            </div>
            <button type="submit" className="brass-button submit-song-button" disabled={submitLoading}>
              {submitLoading ? 'Adding your song...' : 'Submit song'}
            </button>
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
