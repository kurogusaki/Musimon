import React, { useEffect, useLayoutEffect, useState } from 'react';
import { BrowserRouter as Router, Link, Navigate, NavLink, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { getCurrentUser, logout } from './api/auth';
import AuthPage from './pages/AuthPage';
import BattlePage from './pages/BattlePage';
import CustomBattlePage from './pages/CustomBattlePage';
import HomePage from './pages/HomePage';
import SubmissionPage from './pages/SubmissionPage';
import StatsPage from './pages/StatsPage';
import LegalPage from './pages/LegalPage';
import NotFoundPage from './pages/NotFoundPage';
import Footer from './components/Footer';
import './styles/theme.css';
import './App.css';

function Navigation({ authStatus, isAdmin, onLogout, isDarkMode, onThemeToggle }) {
// ... existing Navigation code ...
  return (
    <header className="site-header">
      <Link className="site-brand" to="/" aria-label="Musimon home">
        <img className="brand-mark" src="/musimon-icon.svg" alt="" />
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
        <button
          className="nav-button nav-button-quiet nav-theme-toggle"
          type="button"
          aria-label={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
          title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
          aria-pressed={isDarkMode}
          onClick={onThemeToggle}
        >
          {isDarkMode ? (
            <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42" />
            </svg>
          ) : (
            <svg className="theme-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
              <path d="M20.3 15.3A8.5 8.5 0 0 1 8.7 3.7 8.5 8.5 0 1 0 20.3 15.3Z" />
            </svg>
          )}
        </button>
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

function AppRoutes({ authStatus, isAdmin, onAuthSuccess, onLogout, isDarkMode, onThemeToggle }) {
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
      <Navigation
        authStatus={authStatus}
        isAdmin={isAdmin}
        onLogout={handleLogout}
        isDarkMode={isDarkMode}
        onThemeToggle={onThemeToggle}
      />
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
          <Route
            path="/custom-battle"
            element={
              authStatus === 'authenticated'
                ? <CustomBattlePage />
                : <Navigate to="/login?redirect=%2Fcustom-battle" replace />
            }
          />
          <Route path="/legal/:type" element={<LegalPage />} />
          <Route
            path="/stats"
            element={<StatsPage authenticated={authStatus === 'authenticated'} isAdmin={isAdmin} />}
          />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      )}
      <Footer />
    </div>
  );
}

function App() {
  const [isDarkMode, setIsDarkMode] = useState(
    () => localStorage.getItem('musimon-theme') === 'dark'
  );
  const [authStatus, setAuthStatus] = useState(
    () => (localStorage.getItem('token') ? 'checking' : 'unauthenticated')
  );
  const [isAdmin, setIsAdmin] = useState(false);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = isDarkMode ? 'dark' : 'light';
    localStorage.setItem('musimon-theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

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
        isDarkMode={isDarkMode}
        onThemeToggle={() => setIsDarkMode((current) => !current)}
      />
    </Router>
  );
}

export default App;
