import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from './api/auth';
import AuthPage from './pages/AuthPage';
import BattlePage from './pages/BattlePage';
import HomePage from './pages/HomePage';
import SubmissionPage from './pages/SubmissionPage';
import StatsPage from './pages/StatsPage';
import './styles/theme.css';
import './App.css';

function Navigation({ authStatus, isAdmin, onLogout }) {
  return (
    <header className="site-header">
      <Link className="site-brand" to="/" aria-label="Musimon home">
        <span className="brand-mark" aria-hidden="true">M</span>
        <span>Musimon</span>
      </Link>

      <nav className="main-navigation" aria-label="Main navigation">
        <NavLink to="/" end>Home</NavLink>
        {!isAdmin && <NavLink to="/submit">Submit a song</NavLink>}
        <NavLink to="/battle">Monthly Battle</NavLink>
        <NavLink to="/custom-battle">Custom Battle</NavLink>
        <NavLink to="/stats">Stats</NavLink>
      </nav>

      <div className="account-navigation">
        {authStatus === 'authenticated' ? (
          <button className="nav-button nav-button-quiet" type="button" onClick={onLogout}>
            Log out
          </button>
        ) : authStatus === 'checking' ? (
          <span className="session-label">Checking session</span>
        ) : (
          <>
            <Link className="nav-login" to="/login">Log in</Link>
            <Link className="nav-button" to="/signup">Sign up</Link>
          </>
        )}
      </div>
    </header>
  );
}

function AppRoutes({ authStatus, isAdmin, onAuthSuccess, onLogout }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    onLogout();
    navigate('/', { replace: true });
  };

  const handleAuthSuccess = (user) => {
    onAuthSuccess(user);
    const requestedDestination = new URLSearchParams(location.search).get('redirect');
    const destination = requestedDestination?.startsWith('/') && !requestedDestination.startsWith('//')
      ? requestedDestination
      : '/';
    navigate(destination, { replace: true });
  };

  return (
    <div className="app-shell">
      <Navigation authStatus={authStatus} isAdmin={isAdmin} onLogout={handleLogout} />
      {authStatus === 'checking' ? (
        <main className="state-page" role="status">Checking your session...</main>
      ) : authStatus === 'error' ? (
        <main className="state-page" role="alert">
          <h1>We couldn’t check your session</h1>
          <p>Check your connection, then refresh the page to try again.</p>
        </main>
      ) : (
        <Routes>
          <Route
            path="/"
            element={<HomePage authenticated={authStatus === 'authenticated'} isAdmin={isAdmin} />}
          />
          <Route path="/login" element={<AuthPage key="login" mode="login" onAuthSuccess={handleAuthSuccess} />} />
          <Route path="/signup" element={<AuthPage key="signup" mode="signup" onAuthSuccess={handleAuthSuccess} />} />
          <Route
            path="/submit"
            element={
              authStatus === 'authenticated' && !isAdmin
                ? <SubmissionPage />
                : authStatus === 'authenticated'
                  ? <Navigate to="/battle" replace />
                  : <Navigate to="/login?redirect=%2Fsubmit" replace />
            }
          />
          <Route
            path="/battle"
            element={
              authStatus === 'authenticated'
                ? <BattlePage isAdmin={isAdmin} />
                : <Navigate to="/login?redirect=%2Fbattle" replace />
            }
          />
          <Route path="/custom-battle" element={<CustomBattlePage />} />
          <Route
            path="/stats"
            element={<StatsPage authenticated={authStatus === 'authenticated'} isAdmin={isAdmin} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </div>
  );
}

function CustomBattlePage() {
  return (
    <main className="wide-page info-page">
      <p className="eyebrow">PLAY YOUR WAY</p>
      <h1>Custom Battle</h1>
      <p className="page-lead">
        Set up a quick music battle with your friends. Custom battles are coming soon.
      </p>
      <div className="info-panel">
        <span className="info-panel-mark" aria-hidden="true">01</span>
        <div>
          <h2>Coming soon</h2>
          <p>For now, join the monthly battle and see who takes the crown.</p>
        </div>
      </div>
      <Link className="button-primary" to="/battle">Go to Monthly Battle</Link>
    </main>
  );
}

function App() {
  const [authStatus, setAuthStatus] = useState(
    () => (localStorage.getItem('token') ? 'checking' : 'unauthenticated')
  );
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      return undefined;
    }

    let isMounted = true;
    getCurrentUser()
      .then(({ data }) => {
        if (isMounted) {
          setIsAdmin(Boolean(data.user?.isAdmin));
          setAuthStatus('authenticated');
        }
      })
      .catch((error) => {
        if (!isMounted) return;

        if (error.response?.status === 401) {
          localStorage.removeItem('token');
          setIsAdmin(false);
          setAuthStatus('unauthenticated');
          return;
        }

        console.error('Unable to validate saved session:', error);
        setAuthStatus('error');
      });

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <Router>
      <AppRoutes
        authStatus={authStatus}
        isAdmin={isAdmin}
        onAuthSuccess={(user) => {
          setIsAdmin(Boolean(user?.isAdmin));
          setAuthStatus('authenticated');
        }}
        onLogout={() => {
          setIsAdmin(false);
          setAuthStatus('unauthenticated');
        }}
      />
    </Router>
  );
}

export default App;
