import React, { useState } from 'react';
import { signup, login } from '../api/auth';
import './AuthPage.css';

const AuthPage = ({ mode, setMode, onAuthSuccess }) => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        const { data } = await signup(formData);
        localStorage.setItem('token', data.token);
        onAuthSuccess();
      } else {
        const { data } = await login({ email: formData.email, password: formData.password });
        localStorage.setItem('token', data.token);
        onAuthSuccess();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="card-rivets">
          <span className="rivet tl"></span>
          <span className="rivet tr"></span>
          <span className="rivet bl"></span>
          <span className="rivet br"></span>
        </div>

        <h2>{mode === 'login' ? 'Return to the Machine' : 'Enlist in Musimon'}</h2>

        {error && <div className="auth-error" style={{color: 'var(--color-patina-green)', marginBottom: '10px', fontWeight: 'bold'}}>{error}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          {mode === 'signup' && (
            <div className="input-group">
              <label>Desired Alias</label>
              <input
                type="text"
                name="username"
                value={formData.username}
                onChange={handleChange}
                className="sp-input"
                placeholder="Enter your alias..."
                required
              />
            </div>
          )}

          <div className="input-group">
            <label>Electronic Mail</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="sp-input"
              placeholder="email@domain.com"
              required
            />
          </div>

          <div className="input-group">
            <label>Secret Cipher (Password)</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="sp-input"
              placeholder="••••••••"
              required
            />
          </div>

          <button type="submit" className="sp-button" disabled={loading}>
            <span className="rivet tl"></span>
            <span className="rivet tr"></span>
            <span className="rivet bl"></span>
            <span className="rivet br"></span>
            {loading ? 'Processing...' : (mode === 'login' ? 'Engage' : 'Initialize')}
          </button>
        </form>

        <p className="toggle-text">
          {mode === 'login'
            ? "New to the clash? "
            : "Already enlisted? "}
          <span onClick={() => setMode(mode === 'login' ? 'signup' : 'login')}>
            {mode === 'login' ? 'Create an account' : 'Login here'}
          </span>
        </p>

        {mode === 'signup' && (
          <div className="username-note">
            Note: Your alias may be recalibrated at a later date without losing your recorded triumphs.
          </div>
        )}
      </div>

      <div className="bg-gears" aria-hidden="true">
        <div className="gear gear-large"></div>
        <div className="gear gear-small"></div>
      </div>
    </div>
  );
};

export default AuthPage;
