import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage';
import './styles/theme.css';

function App() {
  const [mode, setMode] = useState('login');
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  const handleAuthSuccess = () => {
    setIsAuthenticated(true);
    // We will redirect to the submission page next
  };

  return (
    <Router>
      <Routes>
        <Route
          path="/"
          element={
            !isAuthenticated ? (
              <AuthPage mode={mode} setMode={setMode} onAuthSuccess={handleAuthSuccess} />
            ) : (
              <Navigate to="/submit" />
            )
          }
        />
        <Route path="/submit" element={<div>Submission Page (Coming Soon)</div>} />
        <Route path="/battle" element={<div>Battle Page (Coming Soon)</div>} />
        <Route path="/stats" element={<div>Stats Page (Coming Soon)</div>} />
      </Routes>
    </Router>
  );
}

export default App;
