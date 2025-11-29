import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';
import UserLayout from '../../components/UserLayout';
import LambMascot from '../../components/LambMascot';
import './Home.css';

function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    try {
      const response = await api.get('/user/dashboard');
      setDashboard(response.data);
    } catch (error) {
      console.error('Failed to load dashboard:', error);
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="loading-container">
          <LambMascot animated size={100} />
          <p>Loading your progress...</p>
        </div>
      </UserLayout>
    );
  }

  const completedCount = dashboard?.progress?.filter(p => p.completed).length || 0;
  const totalSections = dashboard?.progress?.length || 10;

  return (
    <UserLayout>
      <div className="home-container fade-in">
        {/* Header */}
        <div className="home-header">
          <div className="welcome-section">
            <LambMascot animated size={80} />
            <div>
              <h1>Welcome back, {user.name}!</h1>
              <p>Keep up the great work learning the catechism</p>
            </div>
          </div>

          <div className="stats-row">
            <div className="stat-card">
              <div className="stat-icon">🔥</div>
              <div className="stat-content">
                <div className="stat-value">{dashboard?.user?.streak || 0}</div>
                <div className="stat-label">Day Streak</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">⭐</div>
              <div className="stat-content">
                <div className="stat-value">{dashboard?.user?.xp || 0}</div>
                <div className="stat-label">Total XP</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">📚</div>
              <div className="stat-content">
                <div className="stat-value">{completedCount}/{totalSections}</div>
                <div className="stat-label">Sections Done</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon">✅</div>
              <div className="stat-content">
                <div className="stat-value">{dashboard?.todayActivity?.questionsAnswered || 0}</div>
                <div className="stat-label">Today's Questions</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <h2>What would you like to do?</h2>
          <div className="action-grid">
            <button 
              className="action-card primary"
              onClick={() => navigate('/user/sections')}
            >
              <span className="action-icon">📖</span>
              <span className="action-title">Start Learning</span>
              <span className="action-subtitle">Continue your catechism journey</span>
            </button>

            <button 
              className="action-card secondary"
              onClick={() => navigate('/user/random')}
            >
              <span className="action-icon">🎲</span>
              <span className="action-title">Random Challenge</span>
              <span className="action-subtitle">Test your knowledge</span>
            </button>

            <button 
              className="action-card tertiary"
              onClick={() => navigate('/user/leaderboard')}
            >
              <span className="action-icon">🏆</span>
              <span className="action-title">Leaderboard</span>
              <span className="action-subtitle">See top learners</span>
            </button>

            <button 
              className="action-card quaternary"
              onClick={() => navigate('/user/profile')}
            >
              <span className="action-icon">👤</span>
              <span className="action-title">My Profile</span>
              <span className="action-subtitle">View your progress</span>
            </button>
          </div>
        </div>

        {/* Progress Overview */}
        {dashboard?.progress && (
          <div className="progress-overview">
            <h2>Your Progress</h2>
            <div className="section-progress-list">
              {dashboard.progress.map((section, index) => {
                const accuracy = section.totalAttempts > 0 
                  ? Math.round((section.correctAnswers / section.totalAttempts) * 100)
                  : 0;

                return (
                  <div 
                    key={section.id} 
                    className="section-progress-item"
                    onClick={() => navigate(`/user/quiz/${section.id}`)}
                  >
                    <div className="section-number">{index + 1}</div>
                    <div className="section-info">
                      <div className="section-name">{section.name}</div>
                      <div className="section-stats">
                        {section.totalAttempts > 0 ? (
                          <>
                            <span>{section.correctAnswers}/{section.totalAttempts} correct</span>
                            <span className="accuracy">{accuracy}% accuracy</span>
                          </>
                        ) : (
                          <span className="not-started">Not started yet</span>
                        )}
                      </div>
                    </div>
                    {section.completed && (
                      <div className="completion-badge">✓ Complete</div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </UserLayout>
  );
}

export default Home;
