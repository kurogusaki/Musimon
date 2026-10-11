import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getLeaderboard, getMyStats, resetLeaderboard, updateAccount } from '../api/auth';
import './StatsPage.css';

const podiumLabels = ['1st place', '2nd place', '3rd place'];

function Leaderboard({ entries, loading, error }) {
  const podium = entries.slice(0, 3);
  const remaining = entries.slice(3);

  return (
    <section className="stats-leaderboard" aria-labelledby="leaderboard-title">
      <div className="stats-section-heading">
        <p className="eyebrow">THE MONTHLY HALL OF FAME</p>
        <h2 id="leaderboard-title">Leaderboard</h2>
        <p>Ranked by monthly tournament wins.</p>
      </div>

      {loading ? (
        <p className="stats-message" role="status">Loading the leaderboard...</p>
      ) : error ? (
        <p className="stats-message stats-error" role="alert">{error}</p>
      ) : entries.length === 0 ? (
        <p className="stats-message">No champions yet. Join a monthly battle to claim the first spot.</p>
      ) : (
        <>
          <ol className="stats-podium" aria-label="Top three players">
            {podium.map((player, index) => (
              <li className={`podium-place podium-place-${index + 1}`} key={player._id}>
                <span className="podium-rank">{podiumLabels[index]}</span>
                <span className="podium-medal" aria-hidden="true">{['♛', '♜', '♞'][index]}</span>
                <h3>{player.username}</h3>
                <p><strong>{player.wins}</strong> {player.wins === 1 ? 'monthly win' : 'monthly wins'}</p>
              </li>
            ))}
          </ol>

          {remaining.length > 0 && (
            <ol className="stats-rankings" start={4} aria-label="More players">
              {remaining.map((player, index) => (
                <li key={player._id}>
                  <span className="ranking-position">{index + 4}</span>
                  <span className="ranking-name">{player.username}</span>
                  <span>{player.wins} {player.wins === 1 ? 'win' : 'wins'}</span>
                </li>
              ))}
            </ol>
          )}
        </>
      )}

      <p className="leaderboard-note">
        To be part of this leaderboard, join the monthly battle and submit your songs during the monthly entry window.
      </p>
    </section>
  );
}

function AccountSettings({ username, onUpdated }) {
  const [form, setForm] = useState({
    username,
    currentPassword: '',
    newPassword: '',
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    const changes = { currentPassword: form.currentPassword };
    if (form.username.trim() !== username) changes.username = form.username;
    if (form.newPassword) changes.newPassword = form.newPassword;

    try {
      const { data } = await updateAccount(changes);
      onUpdated(data.user);
      setForm({ username: data.user.username, currentPassword: '', newPassword: '' });
      setMessage({ type: 'success', text: data.message });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Could not update your account. Please try again.',
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="stats-account" aria-labelledby="account-title">
      <div className="stats-section-heading">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h2 id="account-title">Account settings</h2>
        <p>Change your username or password. Confirm with your current password to save.</p>
      </div>

      <form className="stats-account-form" onSubmit={handleSubmit}>
        <div className="stats-field">
          <label htmlFor="stats-username">Username</label>
          <input
            className="sp-input"
            id="stats-username"
            value={form.username}
            minLength={3}
            maxLength={30}
            autoComplete="username"
            onChange={(event) => setForm({ ...form, username: event.target.value })}
            required
          />
        </div>
        <div className="stats-field">
          <label htmlFor="stats-current-password">Current password</label>
          <input
            className="sp-input"
            id="stats-current-password"
            type="password"
            value={form.currentPassword}
            autoComplete="current-password"
            onChange={(event) => setForm({ ...form, currentPassword: event.target.value })}
            required
          />
        </div>
        <div className="stats-field">
          <label htmlFor="stats-new-password">New password <span>(optional)</span></label>
          <input
            className="sp-input"
            id="stats-new-password"
            type="password"
            value={form.newPassword}
            minLength={6}
            autoComplete="new-password"
            onChange={(event) => setForm({ ...form, newPassword: event.target.value })}
          />
        </div>
        <button className="brass-button stats-save-button" type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Save account changes'}
        </button>
        {message && (
          <p className={`stats-form-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
            {message.text}
          </p>
        )}
      </form>
    </section>
  );
}

function SubmissionHistory({ submissions, loading, error, isAdmin }) {
  return (
    <section className="stats-submissions" aria-labelledby="submission-history-title">
      <div className="stats-section-heading">
        <p className="eyebrow">YOUR MUSIC PICKS</p>
        <h2 id="submission-history-title">Submitted songs</h2>
        <p>Your monthly song selections, all in one place.</p>
      </div>
      {loading ? (
        <p className="stats-message" role="status">Loading your submissions...</p>
      ) : error ? (
        <p className="stats-message stats-error" role="alert">{error}</p>
      ) : submissions.length === 0 ? (
        <div className="stats-empty">
          <p>{isAdmin ? 'Admin accounts do not enter monthly battles.' : 'You haven’t submitted any songs yet.'}</p>
          {!isAdmin && <Link className="brass-button" to="/submit">Submit a song</Link>}
        </div>
      ) : (
        <div className="submission-history-list">
          {submissions.map((submission) => (
            <article className="submission-history-item" key={submission._id}>
              <div className="submission-history-heading">
                <h3>{submission.month}</h3>
                <time dateTime={submission.submittedAt}>
                  Submitted {new Date(submission.submittedAt).toLocaleDateString()}
                </time>
              </div>
              <ol>
                {submission.songs.map((song, index) => (
                  <li key={`${submission._id}-${index}`}>
                    <span>Song {index + 1}{song.isStar ? ' · Star song' : ''}</span>
                    <a href={song.songUrl} target="_blank" rel="noreferrer">
                      Open song link
                    </a>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function AdminLeaderboardTools({ onReset }) {
  const [resetting, setResetting] = useState(false);
  const [message, setMessage] = useState(null);

  const handleReset = async () => {
    const confirmed = window.confirm(
      'Reset all player wins and points, and delete all tournament, duel, and vote records? Song submissions will be kept. This cannot be undone.'
    );
    if (!confirmed) return;

    setResetting(true);
    setMessage(null);
    try {
      const { data } = await resetLeaderboard();
      onReset();
      setMessage({ type: 'success', text: data.message });
    } catch (error) {
      setMessage({
        type: 'error',
        text: error.response?.data?.message || 'Could not reset the leaderboard. Please try again.',
      });
    } finally {
      setResetting(false);
    }
  };

  return (
    <section className="stats-admin-tools" aria-labelledby="admin-tools-title">
      <div>
        <p className="eyebrow">ADMIN TOOLS</p>
        <h2 id="admin-tools-title">Reset leaderboard</h2>
        <p>
          Clear player wins and points, along with all tournament, duel, and vote records.
          Song submissions and account details will be kept.
        </p>
      </div>
      <button
        className="stats-reset-button"
        type="button"
        onClick={handleReset}
        disabled={resetting}
      >
        {resetting ? 'Resetting...' : 'Reset leaderboard'}
      </button>
      {message && (
        <p className={`stats-form-message ${message.type}`} role={message.type === 'error' ? 'alert' : 'status'}>
          {message.text}
        </p>
      )}
    </section>
  );
}

export default function StatsPage({ authenticated, isAdmin }) {
  const [leaderboard, setLeaderboard] = useState([]);
  const [leaderboardLoading, setLeaderboardLoading] = useState(true);
  const [leaderboardError, setLeaderboardError] = useState('');
  const [account, setAccount] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [personalLoading, setPersonalLoading] = useState(authenticated);
  const [personalError, setPersonalError] = useState('');

  useEffect(() => {
    let mounted = true;
    getLeaderboard()
      .then(({ data }) => {
        if (mounted) setLeaderboard(data.leaderboard);
      })
      .catch((error) => {
        console.error('Error loading leaderboard:', error);
        if (mounted) setLeaderboardError('Could not load the leaderboard. Please try again later.');
      })
      .finally(() => {
        if (mounted) setLeaderboardLoading(false);
      });
    return () => { mounted = false; };
  }, []);

  useEffect(() => {
    if (!authenticated) {
      return undefined;
    }

    let mounted = true;
    getMyStats()
      .then(({ data }) => {
        if (mounted) {
          setAccount(data.user);
          setSubmissions(data.submissions);
        }
      })
      .catch((error) => {
        console.error('Error loading personal stats:', error);
        if (mounted) setPersonalError('Could not load your account details and submissions. Please try again.');
      })
      .finally(() => {
        if (mounted) setPersonalLoading(false);
      });
    return () => { mounted = false; };
  }, [authenticated]);

  return (
    <main className="stats-page">
      <header className="stats-hero">
        <p className="eyebrow">MUSIMON STATS</p>
        <h1>The leaderboard.</h1>
        <p>See who’s winning the monthly music battles, revisit your song picks, and manage your account.</p>
      </header>

      <Leaderboard entries={leaderboard} loading={leaderboardLoading} error={leaderboardError} />

      {isAdmin && <AdminLeaderboardTools onReset={() => { setLeaderboard([]); }} />}

      {authenticated ? (
        personalLoading ? (
          <p className="stats-message stats-personal-loading" role="status">Loading your stats...</p>
        ) : personalError ? (
          <p className="stats-message stats-error stats-personal-loading" role="alert">{personalError}</p>
        ) : account && (
          <div className="stats-personal">
            <AccountSettings key={account.username} username={account.username} onUpdated={setAccount} />
            <SubmissionHistory submissions={submissions} loading={false} error="" isAdmin={isAdmin} />
          </div>
        )
      ) : (
        <section className="stats-signin">
          <h2>Keep track of your own stats</h2>
          <p>Log in to see your submitted songs and manage your username or password.</p>
          <Link className="brass-button" to="/login?redirect=%2Fstats">Log in</Link>
        </section>
      )}
    </main>
  );
}
