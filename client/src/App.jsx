import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { getCurrentUser } from './api/auth';
import AuthPage from './pages/AuthPage';
import './styles/theme.css';

function App() {
  const [mode, setMode] = useState('login');
  const [authStatus, setAuthStatus] = useState(
    () => (localStorage.getItem('token') ? 'checking' : 'unauthenticated')
  );

  useEffect(() => {
    if (!localStorage.getItem('token')) {
      return;
    }

    let isMounted = true;
    getCurrentUser()
      .then(() => {
        if (isMounted) setAuthStatus('authenticated');
      })
      .catch((error) => {
        if (!isMounted) return;

        if (error.response?.status === 401) {
          localStorage.removeItem('token');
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

  const handleAuthSuccess = () => {
    setAuthStatus('authenticated');
  };

  return (
    <Router>
      {authStatus === 'checking' ? (
        <div>Checking your session...</div>
      ) : authStatus === 'error' ? (
        <div role="alert">
          Unable to verify your saved session. Check your connection and refresh the page.
        </div>
      ) : (
        <Routes>
          <Route
            path="/"
            element={
              authStatus === 'authenticated' ? (
                <Navigate to="/submit" replace />
              ) : (
                <AuthPage mode={mode} setMode={setMode} onAuthSuccess={handleAuthSuccess} />
              )
            }
          />
          <Route
            path="/submit"
            element={authStatus === 'authenticated' ? <div>Submission Page (Coming Soon)</div> : <Navigate to="/" replace />}
          />
          <Route
            path="/battle"
            element={authStatus === 'authenticated' ? <div>Battle Page (Coming Soon)</div> : <Navigate to="/" replace />}
          />
          <Route
            path="/stats"
            element={authStatus === 'authenticated' ? <div>Stats Page (Coming Soon)</div> : <Navigate to="/" replace />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </Router>
  );
}

export default App;
