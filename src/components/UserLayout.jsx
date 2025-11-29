import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './UserLayout.css';

function UserLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="user-layout">
      <nav className="user-nav">
        <div className="nav-brand" onClick={() => navigate('/user/home')}>
          <span className="nav-logo">🐑</span>
          <span className="nav-title">Baptist Catechism</span>
        </div>

        <div className="nav-links">
          <button onClick={() => navigate('/user/home')} className="nav-link">
            Home
          </button>
          <button onClick={() => navigate('/user/sections')} className="nav-link">
            Sections
          </button>
          <button onClick={() => navigate('/user/leaderboard')} className="nav-link">
            Leaderboard
          </button>
          <button onClick={() => navigate('/user/profile')} className="nav-link">
            Profile
          </button>
        </div>

        <div className="nav-user">
          <div className="user-info">
            <span className="user-xp">⭐ {user.xp}</span>
            <span className="user-streak">🔥 {user.streak}</span>
          </div>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </nav>

      <main className="user-main">
        {children}
      </main>
    </div>
  );
}

export default UserLayout;
