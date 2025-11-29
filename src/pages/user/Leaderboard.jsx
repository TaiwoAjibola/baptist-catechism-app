import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import UserLayout from '../../components/UserLayout';
import './Leaderboard.css';

function Leaderboard() {
  const [leaderboard, setLeaderboard] = useState([]);
  const [type, setType] = useState('total');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeaderboard();
  }, [type]);

  async function loadLeaderboard() {
    try {
      setLoading(true);
      const response = await api.get(`/leaderboard?type=${type}`);
      setLeaderboard(response.data);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <UserLayout>
      <div className="leaderboard-container fade-in">
        <div className="leaderboard-header">
          <h1>🏆 Leaderboard</h1>
          <p>See how you rank among other learners</p>
        </div>

        <div className="leaderboard-tabs">
          <button
            className={`tab-btn ${type === 'total' ? 'active' : ''}`}
            onClick={() => setType('total')}
          >
            All Time
          </button>
          <button
            className={`tab-btn ${type === 'weekly' ? 'active' : ''}`}
            onClick={() => setType('weekly')}
          >
            This Week
          </button>
          <button
            className={`tab-btn ${type === 'daily' ? 'active' : ''}`}
            onClick={() => setType('daily')}
          >
            Today
          </button>
        </div>

        <div className="leaderboard-card">
          {loading ? (
            <div className="loading-lb">Loading...</div>
          ) : leaderboard.length === 0 ? (
            <div className="empty-lb">
              <p>No data available yet. Start learning to appear on the leaderboard!</p>
            </div>
          ) : (
            <div className="leaderboard-list">
              {leaderboard.map((user, index) => (
                <div key={user.id} className={`leaderboard-item ${index < 3 ? 'top-three' : ''}`}>
                  <div className="rank">
                    {index === 0 && '🥇'}
                    {index === 1 && '🥈'}
                    {index === 2 && '🥉'}
                    {index > 2 && `#${index + 1}`}
                  </div>
                  
                  <div className="user-avatar">
                    {user.avatar ? (
                      <img src={user.avatar} alt={user.name} />
                    ) : (
                      <div className="avatar-placeholder">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                  </div>

                  <div className="user-info">
                    <div className="user-name">{user.name}</div>
                    <div className="user-stats">
                      ⭐ {user.xp} XP {user.streak > 0 && `• 🔥 ${user.streak} day streak`}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
}

export default Leaderboard;
