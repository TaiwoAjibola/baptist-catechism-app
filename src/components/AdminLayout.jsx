import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import './AdminLayout.css';

function AdminLayout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="sidebar-header">
          <h2>🐑 Admin Panel</h2>
        </div>

        <nav className="sidebar-nav">
          <button onClick={() => navigate('/admin/dashboard')} className="nav-item">
            📊 Dashboard
          </button>
          <button onClick={() => navigate('/admin/questions')} className="nav-item">
            ❓ Questions
          </button>
          <button onClick={() => navigate('/admin/upload')} className="nav-item">
            📤 Bulk Upload
          </button>
          <button onClick={() => navigate('/admin/users')} className="nav-item">
            👥 Users
          </button>
          <button onClick={() => navigate('/admin/ai-tools')} className="nav-item">
            🤖 AI Tools
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="admin-info">
            <div className="admin-name">{user?.name || 'Admin'}</div>
            <div className="admin-role">Administrator</div>
          </div>
          <button onClick={logout} className="logout-btn">
            Logout
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <div className="admin-content">
          {children}
        </div>
      </main>
    </div>
  );
}

export default AdminLayout;
