import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { chooseBattleWinner, getCurrentBattle, submitBattleVote } from '../api/auth';
import './BattlePage.css';

const formatDate = (date) => new Date(date).toLocaleDateString(undefined, {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
});

const BattlePage = ({ isAdmin }) => {
  const [battle, setBattle] = useState(null);
  const [ratingsByMatch, setRatingsByMatch] = useState({});
  const [loading, setLoading] = useState(true);
  const [busyMatchId, setBusyMatchId] = useState('');
  const [error, setError] = useState('');

  const loadBattle = useCallback(async () => {
    try {
      const { data } = await getCurrentBattle();
      setBattle(data);
      setError('');
    } catch (requestError) {
      console.error('Could not load the current battle:', requestError);
      setError(requestError.response?.data?.message || 'Could not load the battle. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;
    getCurrentBattle()
      .then(({ data }) => {
        if (isMounted) {
          setBattle(data);
          setError('');
        }
      })
      .catch((requestError) => {
        if (isMounted) {
          console.error('Could not load the current battle:', requestError);
          setError(requestError.response?.data?.message || 'Could not load the battle. Please try again.');
        }
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const refreshInterval = window.setInterval(() => {
      loadBattle();
    }, 15000);

    return () => window.clearInterval(refreshInterval);
  }, [loadBattle]);

  const updateRating = (matchId, index, value) => {
    setRatingsByMatch((current) => {
      const ratings = current[matchId] ? [...current[matchId]] : [5, 5, 5, 5, 5, 5];
      ratings[index] = Number(value);
      return { ...current, [matchId]: ratings };
    });
  };

  const handleVote = async (event, matchId) => {
    event.preventDefault();
    setBusyMatchId(matchId);
    setError('');
    try {
      const ratings = ratingsByMatch[matchId] || [5, 5, 5, 5, 5, 5];
      await submitBattleVote(matchId, ratings);
      await loadBattle();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not save your ratings. Please try again.');
    } finally {
      setBusyMatchId('');
    }
  };

  const handleAdminPick = async (matchId, winnerId) => {
    setBusyMatchId(matchId);
    setError('');
    try {
      await chooseBattleWinner(matchId, winnerId);
      await loadBattle();
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not select the winner. Please try again.');
    } finally {
      setBusyMatchId('');
    }
  };

  if (loading) {
    return <main className="battle-state" role="status">Loading this month’s battle...</main>;
  }

  if (error && !battle) {
    return (
      <main className="battle-state" role="alert">
        <h1>We couldn’t load the battle</h1>
        <p>{error}</p>
        <button className="brass-button" type="button" onClick={loadBattle}>Try again</button>
      </main>
    );
  }

  if (battle?.phase === 'submission-open') {
    return (
      <main className="battle-page">
        <section className="battle-intro">
          <p className="eyebrow">{battle.month.toUpperCase()} BATTLE</p>
          <h1>The songs are coming together.</h1>
          <p className="battle-lead">
            Song submissions are open until {formatDate(battle.closesAt)}. Once the window closes,
            we’ll shuffle everyone who submitted three songs into the bracket.
          </p>
          <div className="battle-count">
            <span className="battle-count-number">{battle.entrantCount}</span>
            <span>{battle.entrantCount === 1 ? 'player signed up' : 'players signed up'}</span>
          </div>
          {isAdmin ? (
            <p className="battle-notice">Admin accounts manage battles but do not submit songs.</p>
          ) : battle.hasSubmitted ? (
            <p className="battle-notice">Your three songs are in. Check back after submissions close.</p>
          ) : (
            <Link className="brass-button" to="/submit">Submit your three songs</Link>
          )}
        </section>
        <aside className="battle-side-note">
          <span className="battle-side-star" aria-hidden="true">✦</span>
          <h2>Then the bracket begins</h2>
          <p>Rate six songs in each duel. Your scores help decide who moves on.</p>
          <p>Star song picks stay hidden until the tournament winner is decided.</p>
        </aside>
      </main>
    );
  }

  if (!battle || battle.phase !== 'bracket') {
    const waitingForEntrants = battle?.phase === 'awaiting-entrants';
    const wasReset = battle?.phase === 'reset';
    return (
      <main className="battle-state">
        <p className="eyebrow">{battle?.month?.toUpperCase()} BATTLE</p>
        <h1>
          {wasReset
            ? 'This month’s tournament was reset.'
            : waitingForEntrants
              ? 'Waiting for one more player.'
              : 'No one entered this month.'}
        </h1>
        <p>
          {wasReset
            ? 'The leaderboard reset removed this month’s bracket and votes. Your song submissions remain saved, and the next monthly battle starts next month.'
            : waitingForEntrants
            ? 'The bracket needs at least two players with three songs submitted.'
            : 'There were no complete three-song entries for this month’s battle.'}
        </p>
        {!isAdmin && waitingForEntrants && <Link className="brass-button" to="/submit">Submit your three songs</Link>}
      </main>
    );
  }

  return (
    <main className="battle-bracket-page">
      <header className="bracket-heading">
        <div>
          <p className="eyebrow">{battle.month.toUpperCase()} TOURNAMENT</p>
          <h1>{battle.champion ? 'The winner is decided.' : 'The battle bracket'}</h1>
          <p className="battle-lead">
            {battle.champion
              ? `${battle.champion.username} won this month’s tournament.`
              : `${battle.entrantCount} players · Round ${battle.currentRound} is open`}
          </p>
        </div>
        <div className={`tournament-status ${battle.status}`}>
          {battle.status === 'completed' ? 'Tournament complete' : 'In progress'}
        </div>
      </header>

      {error && <div className="battle-error" role="alert">{error}</div>}
      {battle.champion && (
        <section className="champion-banner" aria-label="Tournament winner">
          <span className="champion-mark" aria-hidden="true">♛</span>
          <div>
            <p className="eyebrow">THIS MONTH’S WINNER</p>
            <h2>{battle.champion.username}</h2>
            {battle.starsRevealed && <p>Star song picks are now revealed below.</p>}
          </div>
        </section>
      )}

      {!battle.starsRevealed && (
        <p className="star-privacy-note">
          Star song picks stay hidden until the final winner is decided.
        </p>
      )}

      <div className="bracket-rounds">
        {battle.rounds.map((round) => (
          <section className="bracket-round" key={round.number} aria-labelledby={`round-${round.number}`}>
            <h2 id={`round-${round.number}`}>
              {round.number === battle.rounds.length && battle.status === 'completed'
                ? 'Final'
                : `Round ${round.number}`}
            </h2>
            <div className="round-matches">
              {round.matches.map((match) => (
                <MatchCard
                  key={match.id}
                  battle={battle}
                  match={match}
                  isAdmin={isAdmin}
                  ratings={ratingsByMatch[match.id] || [5, 5, 5, 5, 5, 5]}
                  busy={busyMatchId === match.id}
                  onRate={updateRating}
                  onVote={handleVote}
                  onAdminPick={handleAdminPick}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
      <p className="bracket-scoring-note">
        Each vote rates all six songs from 1 to 10. A Star song earns three times its song’s points;
        the Star picks are kept private until the champion is decided.
      </p>
    </main>
  );
};

const MatchCard = ({ battle, match, isAdmin, ratings, busy, onRate, onVote, onAdminPick }) => {
  const canManage = isAdmin && ['voting', 'awaiting-admin'].includes(match.status);
  const participants = [match.player1, match.player2];
  const statusText = {
    voting: `${match.votesReceived} of ${match.eligibleVoterCount} ratings in`,
    completed: 'Winner advances',
    'awaiting-admin': 'Waiting for an admin to choose a winner',
    bye: 'Bye · advances automatically',
  }[match.status];

  return (
    <article className={`duel-card ${match.status}`}>
      <div className="duel-card-heading">
        <span>Duel {match.position + 1}</span>
        <span className="duel-status">{statusText}</span>
      </div>

      {match.status === 'bye' ? (
        <PlayerSongs player={match.player1} winnerId={match.winnerId} starsRevealed={battle.starsRevealed} />
      ) : (
        <>
          <div className="duel-contestants">
            {participants.map((player, side) => (
              <PlayerSongs
                key={player.userId}
                player={player}
                winnerId={match.winnerId}
                starsRevealed={battle.starsRevealed}
                score={match.status === 'completed' ? (side === 0 ? match.score1 : match.score2) : null}
              />
            ))}
          </div>

          {match.canVote && (
            <form className="rating-form" onSubmit={(event) => onVote(event, match.id)}>
              <p className="rating-instructions">Rate each song from 1 to 10</p>
              {participants.map((player, side) => player.songs.map((song, songIndex) => {
                const ratingIndex = side * 3 + songIndex;
                return (
                  <label className="rating-row" key={`${player.userId}-${songIndex}`}>
                    <span>{player.username} · Song {songIndex + 1}</span>
                    <input
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      value={ratings[ratingIndex]}
                      aria-label={`Rate ${player.username}, song ${songIndex + 1}`}
                      onChange={(event) => onRate(match.id, ratingIndex, event.target.value)}
                    />
                    <output>{ratings[ratingIndex]}</output>
                  </label>
                );
              }))}
              <button className="brass-button vote-button" type="submit" disabled={busy}>
                {busy ? 'Saving ratings...' : 'Submit ratings'}
              </button>
            </form>
          )}

          {!match.canVote && match.status === 'voting' && (
            <p className="duel-footnote">
              {match.hasVoted
                ? 'Your ratings are in. Waiting for the other voters.'
                : 'Only other tournament players can rate this duel.'}
            </p>
          )}

          {canManage && (
            <div className="admin-pick">
              <span>Admin: choose the winner</span>
              {participants.map((player) => (
                <button
                  className="admin-winner-button"
                  key={player.userId}
                  type="button"
                  disabled={busy}
                  onClick={() => onAdminPick(match.id, player.userId)}
                >
                  {player.username}
                </button>
              ))}
            </div>
          )}
        </>
      )}
    </article>
  );
};

const PlayerSongs = ({ player, winnerId, starsRevealed, score }) => (
  <section className={`player-songs ${winnerId === player.userId ? 'match-winner' : ''}`}>
    <div className="player-heading">
      <h3>{player.username}</h3>
      {score !== null && score !== undefined && <span className="player-score">{score} pts</span>}
    </div>
    <ol>
      {player.songs.map((song, index) => (
        <li key={`${player.userId}-${index}`}>
          <span className="song-number">Song {index + 1}</span>
          {starsRevealed && song.isStar && <span className="revealed-star" aria-label="Star song">★</span>}
          <a href={song.songUrl} target="_blank" rel="noopener noreferrer">
            Listen <span aria-hidden="true">↗</span>
          </a>
        </li>
      ))}
    </ol>
  </section>
);

export default BattlePage;
