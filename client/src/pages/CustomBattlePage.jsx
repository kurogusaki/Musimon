import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  chooseCustomWinner,
  createCustomLobby,
  getCustomLobby,
  joinCustomLobby,
  rateCustomMatch,
  startCustomLobby,
  submitCustomSong,
  voteKickCustomPlayer,
} from '../api/auth';
import './CustomBattlePage.css';

const CustomBattlePage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const code = searchParams.get('code') || '';
  const [storedLobby, setLobby] = useState(null);
  const [joinCode, setJoinCode] = useState('');
  const [songUrl, setSongUrl] = useState('');
  const [ratingsByMatch, setRatingsByMatch] = useState({});
  const [editingRatingsByMatch, setEditingRatingsByMatch] = useState({});
  const [loading, setLoading] = useState(Boolean(code));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lobby = storedLobby?.code === code ? storedLobby : null;

  const handleLobbyLoadError = useCallback((requestError) => {
    console.error('Could not load custom battle lobby:', requestError);
    if (requestError.response?.status === 401) {
      navigate('/', { replace: true });
      return;
    }
    setError(requestError.response?.data?.message || 'Could not load this lobby. Please try again.');
  }, [navigate]);

  const loadLobby = useCallback(async () => {
    if (!code) return;
    try {
      const { data } = await getCustomLobby(code);
      setLobby(data);
      setError('');
    } catch (requestError) {
      handleLobbyLoadError(requestError);
    } finally {
      setLoading(false);
    }
  }, [code, handleLobbyLoadError]);

  useEffect(() => {
    if (!code) return undefined;
    let isMounted = true;
    getCustomLobby(code)
      .then(({ data }) => {
        if (isMounted) {
          setLobby(data);
          setError('');
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          handleLobbyLoadError(requestError);
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [code, handleLobbyLoadError]);

  useEffect(() => {
    if (!code || !lobby || lobby.status === 'completed') return undefined;
    const intervalId = window.setInterval(loadLobby, 5000);
    return () => window.clearInterval(intervalId);
  }, [code, lobby, loadLobby]);

  const runLobbyAction = async (action) => {
    setBusy(true);
    setError('');
    try {
      const { data } = await action();
      setLobby(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'That action could not be completed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleCreate = async () => {
    setBusy(true);
    setError('');
    try {
      const { data } = await createCustomLobby();
      setLoading(true);
      setSearchParams({ code: data.code });
      setLobby(data);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not create a lobby. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleJoin = async (event) => {
    event.preventDefault();
    await runLobbyAction(async () => {
      const response = await joinCustomLobby(joinCode.trim());
      setLoading(true);
      setSearchParams({ code: response.data.code });
      return response;
    });
  };

  const handleSongSubmit = async (event) => {
    event.preventDefault();
    await runLobbyAction(() => submitCustomSong(code, songUrl));
  };

  const handleVoteKick = async (targetId) => {
    await runLobbyAction(() => voteKickCustomPlayer(code, targetId));
  };

  const handleRatings = async (event, matchId) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      const { data } = await rateCustomMatch(
        code,
        matchId,
        ratingsByMatch[matchId] || [5, 5]
      );
      setLobby(data);
      setEditingRatingsByMatch((current) => ({ ...current, [matchId]: false }));
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save your ratings. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleEditRatings = (matchId, savedRatings) => {
    setRatingsByMatch((current) => ({
      ...current,
      [matchId]: savedRatings || [5, 5],
    }));
    setEditingRatingsByMatch((current) => ({ ...current, [matchId]: true }));
  };

  const handleCancelRatingEdit = (matchId) => {
    setEditingRatingsByMatch((current) => ({ ...current, [matchId]: false }));
    setRatingsByMatch((current) => {
      const updated = { ...current };
      delete updated[matchId];
      return updated;
    });
  };

  const handleRatingChange = (matchId, index, value) => {
    setRatingsByMatch((current) => {
      const ratings = current[matchId] ? [...current[matchId]] : [5, 5];
      ratings[index] = Number(value);
      return { ...current, [matchId]: ratings };
    });
  };

  const handleLeaveView = () => {
    setLobby(null);
    setSearchParams({});
  };

  if (!code) {
    return (
      <main className="custom-page">
        <header className="custom-intro">
          <p className="eyebrow">QUICK PLAY · NO LEADERBOARD POINTS</p>
          <h1>Custom Battle</h1>
          <p className="page-lead">
            Make a lobby for your friends or join one with a four-digit code. Everyone submits one
            song, then rate tracks to move players through a quick bracket.
          </p>
        </header>

        <div className="custom-entry-grid">
          <section className="custom-entry-card custom-create-card">
            <span className="custom-card-number">01</span>
            <h2>Start a lobby</h2>
            <p>Create a private lobby and share its code with your friends.</p>
            <button className="button-primary" type="button" disabled={busy} onClick={handleCreate}>
              {busy ? 'Creating lobby...' : 'Start a lobby'}
            </button>
          </section>

          <section className="custom-entry-card custom-join-card">
            <span className="custom-card-number">02</span>
            <h2>Join a lobby</h2>
            <p>Enter the four-digit code shared by the host.</p>
            <form className="custom-join-form" onSubmit={handleJoin}>
              <label htmlFor="custom-join-code">Lobby code</label>
              <input
                id="custom-join-code"
                className="text-input custom-code-input"
                type="text"
                inputMode="numeric"
                pattern="[0-9]{4}"
                maxLength={4}
                value={joinCode}
                onChange={(event) => setJoinCode(event.target.value.replace(/\D/g, '').slice(0, 4))}
                placeholder="0000"
                required
              />
              <button className="button-primary" type="submit" disabled={busy || joinCode.length !== 4}>
                {busy ? 'Joining...' : 'Join a lobby'}
              </button>
            </form>
          </section>
        </div>
        {error && <p className="custom-error" role="alert">{error}</p>}
      </main>
    );
  }

  if (loading) {
    return <main className="custom-state" role="status">Loading custom lobby...</main>;
  }

  if (!lobby) {
    return (
      <main className="custom-state" role="alert">
        <h1>Couldn’t open this lobby</h1>
        <p>{error}</p>
        <button className="button-primary" type="button" onClick={handleLeaveView}>Back to Custom Battle</button>
      </main>
    );
  }

  if (lobby.isKicked) {
    return (
      <main className="custom-state" role="status">
        <h1>You’ve been removed from this lobby</h1>
        <p>The other players voted to remove you. You can’t rejoin this lobby.</p>
        <button className="button-primary" type="button" onClick={handleLeaveView}>Back to Custom Battle</button>
      </main>
    );
  }

  const currentPlayer = lobby.participants.find((player) => player.isYou);
  const hasSubmittedSong = currentPlayer?.hasSubmitted;

  return (
    <main className="custom-lobby-page">
      <header className="custom-lobby-heading">
        <div>
          <p className="eyebrow">CUSTOM BATTLE · NOT ON THE LEADERBOARD</p>
          <h1>
            {lobby.status === 'completed'
              ? 'Battle complete.'
              : lobby.status === 'in-progress'
                ? 'The bracket is on.'
                : 'Your lobby'}
          </h1>
        </div>
        <div className="custom-lobby-code">
          <span>LOBBY CODE</span>
          <strong aria-label={`Lobby code ${lobby.code}`}>{lobby.code}</strong>
        </div>
      </header>

      {error && <p className="custom-error" role="alert">{error}</p>}

      {lobby.status === 'waiting' && (
        <section className="custom-lobby-section">
          <h2>Share the code to invite players</h2>
          <p>
            {lobby.isHost
              ? 'Once everyone has joined, lock the lobby to open song submissions.'
              : 'The host will lock the lobby when everyone has joined.'}
          </p>
          <p className="custom-hint">Players can vote to remove an inactive non-host. A strict majority is required.</p>
          <PlayerList lobby={lobby} busy={busy} onVoteKick={handleVoteKick} />
          {lobby.participants.length < 3 && (
            <p className="custom-hint">Vote-kicking needs at least three players. The host cannot be removed.</p>
          )}
          {lobby.isHost && (
            <button
              className="button-primary"
              type="button"
              disabled={busy || lobby.participants.length < 2}
              onClick={() => runLobbyAction(() => startCustomLobby(code))}
            >
              {busy ? 'Starting...' : 'Lock lobby & start submissions'}
            </button>
          )}
          {lobby.participants.length < 2 && <p className="custom-hint">At least two players are needed to begin.</p>}
        </section>
      )}

      {lobby.status === 'submitting' && (
        <section className="custom-lobby-section">
          <h2>Submit one song each</h2>
          <p>The bracket starts automatically once every player has submitted a song.</p>
          <p className="custom-hint">Players can vote to remove an inactive non-host. A strict majority is required.</p>
          <PlayerList lobby={lobby} busy={busy} onVoteKick={handleVoteKick} />
          {lobby.participants.length < 3 && (
            <p className="custom-hint">Vote-kicking needs at least three players. The host cannot be removed.</p>
          )}
          {!hasSubmittedSong ? (
            <form className="custom-song-form" onSubmit={handleSongSubmit}>
              <label htmlFor="custom-song-url">Your song link</label>
              <input
                id="custom-song-url"
                className="text-input"
                type="url"
                value={songUrl}
                onChange={(event) => setSongUrl(event.target.value)}
                placeholder="https://..."
                required
              />
              <button className="button-primary" type="submit" disabled={busy}>
                {busy ? 'Saving song...' : 'Submit song'}
              </button>
            </form>
          ) : (
            <p className="custom-hint">Your song is submitted. Waiting for the other players.</p>
          )}
        </section>
      )}

      {lobby.status === 'building' && (
        <section className="custom-lobby-section" role="status">
          <h2>All songs are in</h2>
          <p>Shuffling players into the bracket...</p>
        </section>
      )}

      {(lobby.status === 'in-progress' || lobby.status === 'completed') && (
        <>
          {lobby.champion && (
            <section className="custom-champion">
              <span>WINNER</span>
              <h2>{lobby.champion.username}</h2>
              <p>This custom battle does not change leaderboard wins or points.</p>
            </section>
          )}
          <div className="custom-rounds">
            {lobby.rounds.map((round) => (
              <section className="custom-round" key={round.number}>
                <h2>{round.number === lobby.rounds.length && lobby.status === 'completed' ? 'Final' : `Round ${round.number}`}</h2>
                <div className="custom-match-list">
                  {round.matches.map((match) => (
                    <CustomMatchCard
                      key={match.id}
                      match={match}
                      isHost={lobby.isHost}
                      ratings={ratingsByMatch[match.id] || match.myRatings || [5, 5]}
                      editing={Boolean(editingRatingsByMatch[match.id])}
                      busy={busy}
                      onRate={handleRatingChange}
                      onSubmitRatings={handleRatings}
                      onEditRatings={handleEditRatings}
                      onCancelRatingEdit={handleCancelRatingEdit}
                      onChooseWinner={(winnerId) => runLobbyAction(
                        () => chooseCustomWinner(code, match.id, winnerId)
                      )}
                    />
                  ))}
                </div>
              </section>
            ))}
          </div>
        </>
      )}

      <button className="secondary-button custom-back-button" type="button" onClick={handleLeaveView}>
        Back to Custom Battles
      </button>
    </main>
  );
};

const PlayerList = ({ lobby, busy, onVoteKick }) => (
  <ul className="custom-player-list">
    {lobby.participants.map((player) => (
      <li key={player.userId}>
        <div className="custom-player-identity">
          <span className="custom-player-name">
            {player.username}{String(player.userId) === String(lobby.hostId) ? ' · Host' : ''}
          </span>
          {player.isYou && <span className="custom-you-tag">YOU</span>}
          {player.kickVote && (
            <span className="custom-kick-progress">
              Kick vote: {player.kickVote.votesReceived}/{player.kickVote.requiredVotes}
            </span>
          )}
        </div>
        <div className="custom-player-actions">
          <span>{player.hasSubmitted ? 'Song submitted' : 'Not submitted'}</span>
          {player.canBeVoteKicked && (
            <button
              className="secondary-button custom-kick-button"
              type="button"
              disabled={busy || player.kickVote?.hasVoted}
              onClick={() => onVoteKick(player.userId)}
            >
              {player.kickVote?.hasVoted ? 'Vote recorded' : 'Vote to kick'}
            </button>
          )}
        </div>
      </li>
    ))}
  </ul>
);

const CustomMatchCard = ({
  match,
  isHost,
  ratings,
  editing,
  busy,
  onRate,
  onSubmitRatings,
  onEditRatings,
  onCancelRatingEdit,
  onChooseWinner,
}) => {
  if (!match.player2) {
    return (
      <article className="custom-match-card">
        <h3>{match.player1.username} advances with a bye</h3>
      </article>
    );
  }

  const players = [match.player1, match.player2];
  const statusText = {
    voting: `${match.votesReceived} of ${match.eligibleVoterCount} ratings in`,
    'awaiting-host': match.eligibleVoterCount
      ? 'Waiting for host to break the tie'
      : 'No other players can rate this duel',
    completed: 'Winner advances',
  }[match.status];

  return (
    <article className="custom-match-card">
      <div className="custom-match-meta">
        <span>Duel {match.position + 1}</span>
        <span>{statusText}</span>
      </div>
      <div className="custom-contestants">
        {players.map((player, index) => (
          <section className={`custom-contestant ${match.winnerId === player.userId ? 'is-winner' : ''}`} key={player.userId}>
            <h3>{player.username}{player.isYou && <span className="custom-you-tag">YOU</span>}</h3>
            <a href={player.songUrl} target="_blank" rel="noopener noreferrer">
              Listen to song <span aria-hidden="true">↗</span>
            </a>
            {match.status === 'completed' && <p>{index === 0 ? match.score1 : match.score2} points</p>}
          </section>
        ))}
      </div>

      {match.canVote && match.hasVoted && !editing && (
        <div className="custom-rating-submitted">
          <p role="status">Rating submitted</p>
          <button
            className="secondary-button"
            type="button"
            onClick={() => onEditRatings(match.id, match.myRatings)}
          >
            Edit
          </button>
        </div>
      )}

      {match.canVote && (!match.hasVoted || editing) && (
        <form className="custom-rating-form" onSubmit={(event) => onSubmitRatings(event, match.id)}>
          <p>Rate both songs from 1 to 10</p>
          {players.map((player, index) => (
            <label className="custom-rating-row" key={player.userId}>
              <span>{player.username}</span>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={ratings[index]}
                onChange={(event) => onRate(match.id, index, event.target.value)}
                aria-label={`Rate ${player.username}'s song`}
              />
              <output>{ratings[index]}</output>
            </label>
          ))}
          <button className="button-primary" type="submit" disabled={busy}>
            {busy ? 'Saving ratings...' : match.hasVoted ? 'Update rating' : 'Submit ratings'}
          </button>
          {match.hasVoted && editing && (
            <button
              className="secondary-button"
              type="button"
              disabled={busy}
              onClick={() => onCancelRatingEdit(match.id)}
            >
              Cancel
            </button>
          )}
        </form>
      )}

      {match.status === 'voting' && !match.canVote && (
        <p className="custom-hint">
          Only other lobby players can rate this duel.
        </p>
      )}

      {isHost && match.canChooseWinner && (
        <div className="custom-host-pick">
          <p>Ratings tied. As host, choose who advances.</p>
          {players.map((player) => (
            <button
              className="secondary-button"
              type="button"
              key={player.userId}
              disabled={busy}
              onClick={() => onChooseWinner(player.userId)}
            >
              {player.username} advances
            </button>
          ))}
        </div>
      )}
    </article>
  );
};

export default CustomBattlePage;
