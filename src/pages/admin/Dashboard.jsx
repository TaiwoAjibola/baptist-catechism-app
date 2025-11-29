import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import AdminLayout from '../../components/AdminLayout';
import './Dashboard.css';

function Dashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [aiStatus, setAiStatus] = useState(null);
  const [activeChart, setActiveChart] = useState('activity');

  useEffect(() => {
    loadStats();
    checkAIStatus();
  }, []);

  async function loadStats() {
    try {
      setError(null);
      const response = await api.get('/admin/dashboard');
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load stats:', error);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  async function checkAIStatus() {
    try {
      const response = await api.get('/ai/status');
      setAiStatus(response.data);
    } catch (error) {
      // AI routes might not be set up - silently fail
      setAiStatus({ available: false });
    }
  }

  // Calculate chart data
  function getActivityChartBars() {
    if (!stats?.recentActivity?.length) return [];
    const maxQuestions = Math.max(...stats.recentActivity.map(d => d.questions || 0), 1);
    return stats.recentActivity.map(day => ({
      ...day,
      height: ((day.questions || 0) / maxQuestions) * 100,
      label: new Date(day.date).toLocaleDateString('en-US', { weekday: 'short' })
    }));
  }

  function getDifficultyChartData() {
    if (!stats?.difficultyDist?.length) return [];
    const total = stats.difficultyDist.reduce((sum, d) => sum + d.count, 0);
    const colors = { easy: '#22c55e', medium: '#f59e0b', hard: '#ef4444' };
    let cumulative = 0;
    return stats.difficultyDist.map(d => {
      const start = cumulative;
      cumulative += (d.count / total) * 100;
      return {
        ...d,
        percentage: Math.round((d.count / total) * 100),
        start,
        color: colors[d.difficulty] || '#8b5cf6'
      };
    });
  }

  function getTypeChartData() {
    if (!stats?.questionTypes?.length) return [];
    const total = stats.questionTypes.reduce((sum, t) => sum + t.count, 0);
    return stats.questionTypes.map(t => ({
      ...t,
      percentage: Math.round((t.count / total) * 100),
      label: t.type === 'multiple_choice' ? 'Multiple Choice' : 'Fill in Blank'
    }));
  }

  if (loading) {
    return (
      <AdminLayout>
        <div className="dashboard-loading">
          <div className="loading-spinner"></div>
          <p>Loading dashboard...</p>
        </div>
      </AdminLayout>
    );
  }

  if (error || !stats) {
    return (
      <AdminLayout>
        <div className="dashboard-error">
          <div className="error-icon">⚠️</div>
          <h2>Unable to Load Dashboard</h2>
          <p>{error || 'Failed to load dashboard data'}</p>
          <button className="retry-btn" onClick={loadStats}>
            🔄 Try Again
          </button>
        </div>
      </AdminLayout>
    );
  }

  const activityBars = getActivityChartBars();
  const difficultyData = getDifficultyChartData();
  const typeData = getTypeChartData();

  return (
    <AdminLayout>
      <div className="admin-dashboard fade-in">
        {/* Header */}
        <div className="dashboard-header">
          <div className="header-content">
            <h1>📊 Dashboard</h1>
            <p>Welcome back! Here's what's happening with your platform.</p>
          </div>
          <div className="header-actions">
            <button className="refresh-btn" onClick={loadStats}>
              🔄 Refresh
            </button>
          </div>
        </div>

        {/* AI Status Banner */}
        <div className={`ai-status-banner ${aiStatus?.available ? 'available' : 'unavailable'}`}>
          <div className="ai-status-icon">
            {aiStatus?.available ? '🤖' : '⚠️'}
          </div>
          <div className="ai-status-info">
            <span className="ai-status-label">AI Status</span>
            <span className="ai-status-text">
              {aiStatus?.available 
                ? `Ollama running • ${aiStatus.models?.[0] || 'Model ready'}`
                : 'Ollama not running • AI features unavailable'}
            </span>
          </div>
          {aiStatus?.available && (
            <button className="ai-tools-btn" onClick={() => navigate('/admin/ai-tools')}>
              Open AI Tools →
            </button>
          )}
        </div>

        {/* Main Stats Grid */}
        <div className="main-stats-grid">
          <div className="stat-card primary">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalUsers}</div>
              <div className="stat-label">Total Users</div>
              <div className="stat-sub">
                <span className="highlight">{stats.activeToday}</span> active today
              </div>
            </div>
          </div>

          <div className="stat-card success">
            <div className="stat-icon">❓</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalQuestions}</div>
              <div className="stat-label">Questions</div>
              <div className="stat-sub">
                <span className="highlight">{stats.totalVariants}</span> variants
              </div>
            </div>
          </div>

          <div className="stat-card warning">
            <div className="stat-icon">🎯</div>
            <div className="stat-content">
              <div className="stat-value">{stats.avgAccuracy}%</div>
              <div className="stat-label">Avg. Accuracy</div>
              <div className="stat-sub">
                <span className="highlight">{stats.totalCorrectAnswers}</span> correct answers
              </div>
            </div>
          </div>

          <div className="stat-card info">
            <div className="stat-icon">⚡</div>
            <div className="stat-content">
              <div className="stat-value">{stats.totalXP?.toLocaleString()}</div>
              <div className="stat-label">Total XP Earned</div>
              <div className="stat-sub">
                <span className="highlight">{stats.xpEarnedToday}</span> today
              </div>
            </div>
          </div>
        </div>

        {/* Secondary Stats */}
        <div className="secondary-stats">
          <div className="mini-stat">
            <span className="mini-icon">🔥</span>
            <span className="mini-value">{stats.usersWithStreaks}</span>
            <span className="mini-label">Active Streaks</span>
          </div>
          <div className="mini-stat">
            <span className="mini-icon">🏆</span>
            <span className="mini-value">{stats.highestStreak}</span>
            <span className="mini-label">Highest Streak</span>
          </div>
          <div className="mini-stat">
            <span className="mini-icon">📚</span>
            <span className="mini-value">{stats.totalSections}</span>
            <span className="mini-label">Sections</span>
          </div>
          <div className="mini-stat">
            <span className="mini-icon">📝</span>
            <span className="mini-value">{stats.questionsAnsweredToday}</span>
            <span className="mini-label">Answered Today</span>
          </div>
          <div className="mini-stat">
            <span className="mini-icon">👤</span>
            <span className="mini-value">{stats.activeThisWeek}</span>
            <span className="mini-label">Active This Week</span>
          </div>
        </div>

        {/* Charts Section */}
        <div className="charts-section">
          <div className="chart-tabs">
            <button 
              className={`chart-tab ${activeChart === 'activity' ? 'active' : ''}`}
              onClick={() => setActiveChart('activity')}
            >
              📈 Activity
            </button>
            <button 
              className={`chart-tab ${activeChart === 'sections' ? 'active' : ''}`}
              onClick={() => setActiveChart('sections')}
            >
              📚 Sections
            </button>
            <button 
              className={`chart-tab ${activeChart === 'types' ? 'active' : ''}`}
              onClick={() => setActiveChart('types')}
            >
              📊 Question Types
            </button>
          </div>

          <div className="chart-container">
            {activeChart === 'activity' && (
              <div className="activity-chart">
                <h3>Last 7 Days Activity</h3>
                <div className="bar-chart">
                  {activityBars.length > 0 ? (
                    activityBars.map((day, i) => (
                      <div key={i} className="bar-column">
                        <div className="bar-wrapper">
                          <div 
                            className="bar" 
                            style={{ height: `${day.height}%` }}
                            title={`${day.questions} questions`}
                          >
                            <span className="bar-value">{day.questions}</span>
                          </div>
                        </div>
                        <span className="bar-label">{day.label}</span>
                        <span className="bar-users">{day.activeUsers} 👤</span>
                      </div>
                    ))
                  ) : (
                    <div className="no-data">No activity data yet</div>
                  )}
                </div>
              </div>
            )}

            {activeChart === 'sections' && (
              <div className="sections-chart">
                <h3>Questions per Section</h3>
                <div className="horizontal-bars">
                  {stats.questionsPerSection?.map((section, i) => {
                    const maxCount = Math.max(...stats.questionsPerSection.map(s => s.count), 1);
                    const width = (section.count / maxCount) * 100;
                    return (
                      <div key={i} className="h-bar-row">
                        <span className="h-bar-label">{section.name}</span>
                        <div className="h-bar-track">
                          <div 
                            className="h-bar-fill" 
                            style={{ width: `${width}%` }}
                          />
                          <span className="h-bar-value">{section.count}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {activeChart === 'types' && (
              <div className="types-chart">
                <h3>Question Distribution</h3>
                <div className="distribution-grid">
                  <div className="donut-container">
                    <div className="donut-chart">
                      <svg viewBox="0 0 100 100">
                        {typeData.map((type, i) => {
                          const offset = typeData.slice(0, i).reduce((sum, t) => sum + t.percentage, 0);
                          return (
                            <circle
                              key={i}
                              cx="50"
                              cy="50"
                              r="40"
                              fill="none"
                              stroke={type.type === 'multiple_choice' ? '#8b5cf6' : '#f59e0b'}
                              strokeWidth="20"
                              strokeDasharray={`${type.percentage * 2.51} 251`}
                              strokeDashoffset={-offset * 2.51}
                              transform="rotate(-90 50 50)"
                            />
                          );
                        })}
                      </svg>
                      <div className="donut-center">
                        <span className="donut-total">{stats.totalQuestions}</span>
                        <span className="donut-label">Total</span>
                      </div>
                    </div>
                  </div>
                  <div className="type-legend">
                    {typeData.map((type, i) => (
                      <div key={i} className="legend-item">
                        <span 
                          className="legend-color" 
                          style={{ background: type.type === 'multiple_choice' ? '#8b5cf6' : '#f59e0b' }}
                        />
                        <span className="legend-label">{type.label}</span>
                        <span className="legend-value">{type.count} ({type.percentage}%)</span>
                      </div>
                    ))}
                  </div>
                  <div className="difficulty-breakdown">
                    <h4>By Difficulty</h4>
                    <div className="difficulty-bar">
                      {difficultyData.map((d, i) => (
                        <div 
                          key={i}
                          className="difficulty-segment"
                          style={{ 
                            width: `${d.percentage}%`, 
                            background: d.color 
                          }}
                          title={`${d.difficulty}: ${d.count} (${d.percentage}%)`}
                        />
                      ))}
                    </div>
                    <div className="difficulty-legend">
                      {difficultyData.map((d, i) => (
                        <span key={i} className="diff-item">
                          <span className="diff-dot" style={{ background: d.color }} />
                          {d.difficulty} ({d.percentage}%)
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions-section">
          <h2>⚡ Quick Actions</h2>
          <div className="quick-actions-grid">
            <button className="action-card" onClick={() => navigate('/admin/questions/new')}>
              <span className="action-icon">➕</span>
              <span className="action-text">Add Question</span>
            </button>
            <button className="action-card" onClick={() => navigate('/admin/upload')}>
              <span className="action-icon">📤</span>
              <span className="action-text">Bulk Upload</span>
            </button>
            <button className="action-card" onClick={() => navigate('/admin/questions')}>
              <span className="action-icon">📝</span>
              <span className="action-text">Manage Questions</span>
            </button>
            <button className="action-card" onClick={() => navigate('/admin/users')}>
              <span className="action-icon">👥</span>
              <span className="action-text">Manage Users</span>
            </button>
            <button className="action-card" onClick={() => navigate('/admin/ai-tools')}>
              <span className="action-icon">🤖</span>
              <span className="action-text">AI Tools</span>
            </button>
          </div>
        </div>

        {/* Bottom Grid - Lists */}
        <div className="bottom-grid">
          {/* Top Users */}
          <div className="list-card">
            <div className="list-header">
              <h3>🏆 Top Users</h3>
              <button className="view-all-btn" onClick={() => navigate('/admin/users')}>
                View All →
              </button>
            </div>
            <div className="list-content">
              {stats.topUsers?.length > 0 ? (
                stats.topUsers.map((user, i) => (
                  <div key={user.id} className="list-item user-item">
                    <span className="rank-badge">#{i + 1}</span>
                    <div className="user-avatar">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} />
                      ) : (
                        <span>{user.name?.charAt(0)}</span>
                      )}
                    </div>
                    <div className="user-info">
                      <span className="user-name">{user.name}</span>
                      <span className="user-email">{user.email}</span>
                    </div>
                    <div className="user-stats">
                      <span className="xp-badge">⚡ {user.xp}</span>
                      {user.streak > 0 && <span className="streak-badge">🔥 {user.streak}</span>}
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-list">No users yet</div>
              )}
            </div>
          </div>

          {/* Recent Questions */}
          <div className="list-card">
            <div className="list-header">
              <h3>📝 Recent Questions</h3>
              <button className="view-all-btn" onClick={() => navigate('/admin/questions')}>
                View All →
              </button>
            </div>
            <div className="list-content">
              {stats.recentQuestions?.length > 0 ? (
                stats.recentQuestions.slice(0, 5).map((q) => (
                  <div key={q.id} className="list-item question-item">
                    <div className="question-info">
                      <span className="question-text">{q.question}</span>
                      <div className="question-meta">
                        <span className={`type-badge ${q.type}`}>
                          {q.type === 'multiple_choice' ? '🔘 MCQ' : '✏️ Fill'}
                        </span>
                        <span className={`diff-badge ${q.difficulty}`}>{q.difficulty}</span>
                        <span className="section-name">{q.sectionName}</span>
                      </div>
                    </div>
                    <button 
                      className="edit-btn"
                      onClick={() => navigate(`/admin/questions/edit/${q.id}`)}
                    >
                      Edit
                    </button>
                  </div>
                ))
              ) : (
                <div className="empty-list">No questions yet</div>
              )}
            </div>
          </div>

          {/* Recent Users */}
          <div className="list-card">
            <div className="list-header">
              <h3>🆕 New Users</h3>
            </div>
            <div className="list-content">
              {stats.recentUsers?.length > 0 ? (
                stats.recentUsers.map((user) => (
                  <div key={user.id} className="list-item user-item compact">
                    <div className="user-avatar small">
                      {user.avatar ? (
                        <img src={user.avatar} alt={user.name} />
                      ) : (
                        <span>{user.name?.charAt(0)}</span>
                      )}
                    </div>
                    <div className="user-info">
                      <span className="user-name">{user.name}</span>
                      <span className="join-date">
                        Joined {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="empty-list">No users yet</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}

export default Dashboard;
