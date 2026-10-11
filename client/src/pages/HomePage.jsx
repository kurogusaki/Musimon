import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

const HomePage = ({ authenticated, isAdmin }) => (
  <main className="home-page">
    <section className="home-hero">
      <div className="hero-copy">
        <p className="eyebrow">A MONTHLY MUSIC BATTLE FOR FRIENDS</p>
        <h1>One song can change the whole night.</h1>
        <p className="hero-lead">
          Submit three songs each month, choose one as your Star song, and earn 3× points on that pick.
        </p>
        <div className="hero-actions">
          <Link className="button-primary" to={authenticated ? (isAdmin ? '/battle' : '/submit') : '/signup'}>
            {authenticated ? (isAdmin ? 'Monthly Battle' : 'Submit a song') : 'Sign up'}
          </Link>
          {!authenticated && <Link className="secondary-button" to="/login">Log in</Link>}
        </div>
      </div>
      <div className="hero-stats" aria-label="Monthly battle format: three songs, one Star song, three times the points">
        <div className="hero-stat">
          <span className="hero-stat-value">03</span>
          <span className="hero-stat-label">Songs</span>
        </div>
        <div className="hero-stat">
          <span className="hero-stat-value">01</span>
          <span className="hero-stat-label">Star song</span>
        </div>
        <div className="hero-stat">
          <span className="hero-stat-value">3×</span>
          <span className="hero-stat-label">Points for your Star song</span>
        </div>
      </div>
    </section>

    <section className="how-it-works" aria-labelledby="how-heading">
      <div className="section-heading">
        <p className="eyebrow">YOUR MONTHLY PICKS</p>
        <h2 id="how-heading">Three songs. One Star song.</h2>
      </div>
      <div className="steps-grid">
        <article className="step-item">
          <span className="step-number">3 SONGS</span>
          <h3>Share your rotation</h3>
          <p>Submit three song links for the monthly battle.</p>
        </article>
        <article className="step-item">
          <span className="step-number">1 STAR</span>
          <h3>Choose your favorite</h3>
          <p>Mark one of your three songs as your Star song.</p>
        </article>
        <article className="step-item">
          <span className="step-number">3× POINTS</span>
          <h3>Back your Star song</h3>
          <p>Your Star song is worth three times the points.</p>
        </article>
      </div>
    </section>

    <footer className="home-footer">
      <span>Made for the songs you can’t stop sharing.</span>
      <Link to={authenticated ? (isAdmin ? '/battle' : '/submit') : '/signup'}>
        {authenticated ? (isAdmin ? 'Monthly Battle' : 'Add your song') : 'Join Musimon'}
      </Link>
    </footer>
  </main>
);

export default HomePage;
