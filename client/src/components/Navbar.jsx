import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

const LINKS = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/recommendations', label: 'Matches' },
  { to: '/swap-requests', label: 'Requests' },
  { to: '/sessions', label: 'Sessions' },
  { to: '/leaderboard', label: 'Leaderboard' }
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="navbar">
      <div className="navbar-inner container">
        <Link to={user ? '/dashboard' : '/'} className="navbar-logo" onClick={() => setOpen(false)}>
          <span className="logo-mark">⇄</span> SkillSwap
        </Link>

        {user && (
          <nav className={`navbar-links ${open ? 'is-open' : ''}`}>
            {LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) => `navbar-link ${isActive ? 'is-active' : ''}`}
                onClick={() => setOpen(false)}
              >
                {link.label}
              </NavLink>
            ))}
            <NavLink to="/profile" className="navbar-link navbar-link-mobile-only" onClick={() => setOpen(false)}>
              Profile
            </NavLink>
          </nav>
        )}

        <div className="navbar-actions">
          {user ? (
            <>
              <Link to="/profile" className="navbar-avatar" title={user.name}>
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </Link>
              <button className="btn btn-outline btn-sm" onClick={handleLogout}>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Log In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </>
          )}
          {user && (
            <button className="navbar-burger" onClick={() => setOpen(!open)} aria-label="Toggle menu">
              <span></span><span></span><span></span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
