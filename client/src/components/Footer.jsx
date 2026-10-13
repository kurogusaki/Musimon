import React from 'react';
import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="footer-content">
        <div className="footer-legal">
          <span>© {CURRENT_YEAR} Musimon. All rights reserved.</span>
          <nav className="footer-nav">
            <Link to="/legal/terms">Terms</Link>
            <Link to="/legal/privacy">Privacy</Link>
            <Link to="/legal/accessibility">Accessibility</Link>
          </nav>
        </div>
        <div className="footer-contact">
          <a href="mailto:support@musimon.app" className="contact-link">support@musimon.app</a>
          <a href="tel:+1234567890" className="contact-link">Contact Support</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
