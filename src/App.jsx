import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';

// User pages
import UserHome from './pages/user/Home';
import Sections from './pages/user/Sections';
import Quiz from './pages/user/Quiz';
import RandomQuiz from './pages/user/RandomQuiz';
import Leaderboard from './pages/user/Leaderboard';
import Profile from './pages/user/Profile';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminQuestions from './pages/admin/Questions';
import AdminQuestionForm from './pages/admin/QuestionForm';
import AdminUpload from './pages/admin/Upload';
import AdminUsers from './pages/admin/Users';
import AITools from './pages/admin/AITools';

// Protected route components
function ProtectedRoute({ children, requireAdmin = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        height: '100vh',
        color: 'white',
        fontSize: '24px'
      }}>
        Loading...
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (requireAdmin && user.role !== 'admin') {
    return <Navigate to="/user/home" replace />;
  }

  return children;
}

function AppRoutes() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Redirect root based on auth status */}
      <Route path="/" element={
        user ? (
          user.role === 'admin' ? <Navigate to="/admin/dashboard" replace /> : <Navigate to="/user/home" replace />
        ) : (
          <Navigate to="/login" replace />
        )
      } />

      {/* Auth routes */}
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin/dashboard' : '/user/home'} replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/user/home" replace /> : <Register />} />

      {/* User routes */}
      <Route path="/user/home" element={<ProtectedRoute><UserHome /></ProtectedRoute>} />
      <Route path="/user/sections" element={<ProtectedRoute><Sections /></ProtectedRoute>} />
      <Route path="/user/quiz/:sectionId" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
      <Route path="/user/random" element={<ProtectedRoute><RandomQuiz /></ProtectedRoute>} />
      <Route path="/user/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
      <Route path="/user/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />

      {/* Admin routes */}
      <Route path="/admin/dashboard" element={<ProtectedRoute requireAdmin><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/questions" element={<ProtectedRoute requireAdmin><AdminQuestions /></ProtectedRoute>} />
      <Route path="/admin/questions/new" element={<ProtectedRoute requireAdmin><AdminQuestionForm /></ProtectedRoute>} />
      <Route path="/admin/questions/edit/:id" element={<ProtectedRoute requireAdmin><AdminQuestionForm /></ProtectedRoute>} />
      <Route path="/admin/upload" element={<ProtectedRoute requireAdmin><AdminUpload /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute requireAdmin><AdminUsers /></ProtectedRoute>} />
      <Route path="/admin/ai-tools" element={<ProtectedRoute requireAdmin><AITools /></ProtectedRoute>} />

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
