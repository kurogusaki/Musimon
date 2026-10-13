import React from 'react';
import { useNavigate } from 'react-router-dom';

const NotFoundPage = () => {
  const navigate = useNavigate();

  return (
    <main className="custom-state" role="alert">
      <h1 style={{ fontSize: 'var(--text-page)' }}>404</h1>
      <h2>Page Not Found</h2>
      <p>The page you are looking for doesn't exist or has been moved.</p>
      <button className="button-primary" type="button" onClick={() => navigate('/')}>
        Back to Home
      </button>
    </main>
  );
};

export default NotFoundPage;
