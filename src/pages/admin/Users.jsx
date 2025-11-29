import React, { useState, useEffect } from 'react';
import api from '../../utils/api';
import AdminLayout from '../../components/AdminLayout';
import './Users.css';

function Users() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadUsers();
  }, []);

  async function loadUsers() {
    try {
      const response = await api.get('/admin/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Failed to load users:', error);
    } finally {
      setLoading(false);
    }
  }

  async function handleRoleChange(userId, currentRole) {
    const newRole = currentRole === 'user' ? 'admin' : 'user';
    if (!confirm(`Change user role to ${newRole}?`)) return;

    try {
      await api.put(`/admin/users/${userId}/role`, { role: newRole });
      loadUsers();
    } catch (error) {
      console.error('Failed to update role:', error);
      alert('Failed to update role');
    }
  }

  async function handleReset(userId, type) {
    const message = type === 'all' 
      ? 'Reset all user stats (XP and streak)?' 
      : `Reset user ${type}?`;
    
    if (!confirm(message)) return;

    try {
      await api.put(`/admin/users/${userId}/reset`, { resetType: type });
      loadUsers();
    } catch (error) {
      console.error('Failed to reset:', error);
      alert('Failed to reset user stats');
    }
  }

  return (
    <AdminLayout>
      <div className="users-page fade-in">
        <div className="users-header">
          <div>
            <h1>Users</h1>
            <p>Manage all registered users</p>
          </div>
        </div>

        {loading ? (
          <div className="loading">Loading users...</div>
        ) : (
          <div className="users-table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>XP</th>
                  <th>Streak</th>
                  <th>Joined</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-cell">
                        <div className="user-avatar-small">
                          {user.avatar?.startsWith('/') ? '🐑' : user.avatar || '👤'}
                        </div>
                        <span>{user.name}</span>
                      </div>
                    </td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>{user.xp}</td>
                    <td>🔥 {user.streak}</td>
                    <td>{new Date(user.createdAt).toLocaleDateString()}</td>
                    <td>
                      <div className="user-actions">
                        <button
                          onClick={() => handleRoleChange(user.id, user.role)}
                          className="btn-action role"
                          title="Toggle role"
                        >
                          {user.role === 'user' ? '⬆️ Make Admin' : '⬇️ Make User'}
                        </button>
                        <button
                          onClick={() => handleReset(user.id, 'all')}
                          className="btn-action reset"
                          title="Reset stats"
                        >
                          🔄 Reset
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}

export default Users;
