import React, { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../utils/api';
import UserLayout from '../../components/UserLayout';
import './Profile.css';

function Profile() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [avatar, setAvatar] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    try {
      const response = await api.get('/user/profile');
      setProfile(response.data);
      setName(response.data.user.name);
      setAvatar(response.data.user.avatar || '');
    } catch (error) {
      console.error('Failed to load profile:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleSave() {
    try {
      setSaving(true);
      await updateUser({ name, avatar: avatar || undefined });
      setEditing(false);
      await loadProfile();
    } catch (error) {
      console.error('Failed to update profile:', error);
      alert('Failed to update profile');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <UserLayout>
        <div className="loading">Loading profile...</div>
      </UserLayout>
    );
  }

  const avatarOptions = [
    '/avatars/default.svg',
    '👤', '😊', '🎓', '📚', '⭐', '🌟', '💙', '❤️'
  ];

  return (
    <UserLayout>
      <div className="profile-container fade-in">
        <div className="profile-header">
          <h1>My Profile</h1>
        </div>

        <div className="profile-card">
          <div className="profile-main">
            <div className="profile-avatar-section">
              {editing ? (
                <div className="avatar-picker">
                  <p>Choose an avatar:</p>
                  <div className="avatar-options">
                    {avatarOptions.map((av, i) => (
                      <div
                        key={i}
                        className={`avatar-option ${avatar === av ? 'selected' : ''}`}
                        onClick={() => setAvatar(av)}
                      >
                        {av.startsWith('/') ? '🐑' : av}
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="profile-avatar-large">
                  {user.avatar?.startsWith('/') ? '🐑' : user.avatar || '👤'}
                </div>
              )}
            </div>

            <div className="profile-info">
              {editing ? (
                <div className="edit-form">
                  <div className="form-group">
                    <label>Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                  <div className="edit-actions">
                    <button onClick={handleSave} disabled={saving} className="save-btn">
                      {saving ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button onClick={() => setEditing(false)} className="cancel-btn">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <h2>{profile.user.name}</h2>
                  <p className="profile-email">{profile.user.email}</p>
                  <button onClick={() => setEditing(true)} className="edit-btn">
                    Edit Profile
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="profile-stats">
            <div className="stat-box">
              <div className="stat-icon">⭐</div>
              <div className="stat-value">{profile.user.xp}</div>
              <div className="stat-label">Total XP</div>
            </div>

            <div className="stat-box">
              <div className="stat-icon">🔥</div>
              <div className="stat-value">{profile.user.streak}</div>
              <div className="stat-label">Day Streak</div>
            </div>

            <div className="stat-box">
              <div className="stat-icon">✅</div>
              <div className="stat-value">{profile.completedSections}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>

          {profile.strongest && (
            <div className="profile-insights">
              <h3>Your Performance</h3>
              <div className="insights-grid">
                <div className="insight-card strong">
                  <div className="insight-label">💪 Strongest</div>
                  <div className="insight-value">{profile.strongest.sectionName}</div>
                  <div className="insight-stat">
                    {Math.round(profile.strongest.accuracy * 100)}% accuracy
                  </div>
                </div>

                {profile.weakest && profile.weakest.sectionName !== profile.strongest.sectionName && (
                  <div className="insight-card weak">
                    <div className="insight-label">📖 Needs Practice</div>
                    <div className="insight-value">{profile.weakest.sectionName}</div>
                    <div className="insight-stat">
                      {Math.round(profile.weakest.accuracy * 100)}% accuracy
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </UserLayout>
  );
}

export default Profile;
