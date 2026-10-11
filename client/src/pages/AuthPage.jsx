import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { login, signup } from '../api/auth';
import './AuthPage.css';

const AuthPage = ({ mode, onAuthSuccess }) => {
  const location = useLocation();
  const isSignup = mode === 'signup';
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data } = isSignup
        ? await signup(formData)
        : await login({ username: formData.username, password: formData.password });
      localStorage.setItem('token', data.token);
      onAuthSuccess(data.user);
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const switchPath = isSignup ? '/login' : '/signup';

  return (
    <main className="auth-page">
      <section className="auth-intro">
        <p className="eyebrow">MUSIMON MUSIC BATTLES</p>
        <h1>{isSignup ? 'Bring your favorite songs to the table.' : 'Good to have you back.'}</h1>
        <p>
          {isSignup
            ? 'Create an account, pick a song, and find out what your friends are listening to.'
            : 'Log in to add your song and keep up with this month’s battle.'}
        </p>
        <Link className="auth-back-link" to="/">← Back to home</Link>
      </section>

      <section className="auth-form-area" aria-labelledby="auth-heading">
        <div className="auth-form-heading">
          <p className="eyebrow">YOUR MUSIC, YOUR CREW</p>
          <h2 id="auth-heading">{isSignup ? 'Sign up' : 'Log in'}</h2>
          <p>{isSignup ? 'It only takes a minute to get started.' : 'Welcome back to Musimon.'}</p>
        </div>

        {error && <div className="auth-error" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {isSignup && (
            <div className="input-group">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="text-input"
                placeholder="Choose a username"
                autoComplete="username"
                required
              />
            </div>
          )}

          {isSignup ? (
            <div className="input-group">
              <label htmlFor="email">Email</label>
              <input
                id="email"
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="text-input"
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
          ) : (
            <div className="input-group">
              <label htmlFor="login-username">Username</label>
              <input
                id="login-username"
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="text-input"
                placeholder="Your username"
                autoComplete="username"
                required
              />
            </div>
          )}

          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="text-input"
              placeholder="At least 6 characters"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              minLength={isSignup ? 6 : undefined}
              required
            />
          </div>

          <button type="submit" className="button-primary auth-submit" disabled={loading}>
            {loading ? 'Please wait...' : isSignup ? 'Create account' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">
          {isSignup ? 'Already have an account?' : 'New to Musimon?'}{' '}
          <Link to={`${switchPath}${location.search}`}>
            {isSignup ? 'Log in' : 'Sign up'}
          </Link>
        </p>
      </section>
    </main>
  );
};

export default AuthPage;
