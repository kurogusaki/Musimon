import React from 'react';
import { Link } from 'react-router-dom';
import './HomePage.css';

const HomePage = ({ authenticated }) => (
  <main className="home-page">
    <section className="home-hero">
      <div className="hero-copy">
        <p className="eyebrow">A MONTHLY MUSIC BATTLE FOR FRIENDS</p>
        <h1>One song can change the whole night.</h1>
        <p className="hero-lead">
          Pick a track, share it with your friends, and see whose song wins this month.
        </p>
        <div className="hero-actions">
          <Link className="brass-button" to={authenticated ? '/submit' : '/signup'}>
            {authenticated ? 'Submit a song' : 'Sign up'}
          </Link>
          {!authenticated && <Link className="secondary-button" to="/login">Log in</Link>}
        </div>
      </div>
      <div className="hero-record" aria-hidden="true">
        <div className="record-grooves">
          <div className="record-label">M</div>
        </div>
        <span className="record-caption">SIDE A — YOUR NEXT FAVORITE</span>
      </div>
      <span className="hero-rivet hero-rivet-one" aria-hidden="true" />
      <span className="hero-rivet hero-rivet-two" aria-hidden="true" />
    </section>

    <section className="how-it-works" aria-labelledby="how-heading">
      <div className="section-heading">
        <p className="eyebrow">THREE SIMPLE STEPS</p>
        <h2 id="how-heading">Good music. Good friends. A little friendly competition.</h2>
      </div>
      <div className="steps-grid">
        <article className="step-item">
          <span className="step-number">01</span>
          <h3>Pick your song</h3>
          <p>Choose the track you want to represent you this month.</p>
        </article>
        <article className="step-item">
          <span className="step-number">02</span>
          <h3>Share the battle</h3>
          <p>Send your pick to your friends and listen to everyone’s choices.</p>
        </article>
        <article className="step-item">
          <span className="step-number">03</span>
          <h3>See who wins</h3>
          <p>Keep up with the results and celebrate the month’s favorite song.</p>
        </article>
      </div>
    </section>

    <footer className="home-footer">
      <span>Made for the songs you can’t stop sharing.</span>
      <Link to={authenticated ? '/submit' : '/signup'}>
        {authenticated ? 'Add your song' : 'Join Musimon'}
      </Link>
    </footer>
  </main>
);

export default HomePage;
