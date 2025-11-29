import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const initializedRef = useRef(false);

  // Only verify token on initial mount
  useEffect(() => {
    if (initializedRef.current) return;
    initializedRef.current = true;

    const token = localStorage.getItem('token');
    if (token) {
      verifyToken();
    } else {
      setLoading(false);
    }
  }, []);

  async function verifyToken() {
    try {
      const response = await api.get('/auth/verify');
      setUser(response.data.user);
    } catch (error) {
      console.error('Token verification failed:', error);
      localStorage.removeItem('token');
      setUser(null);
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    const response = await api.post('/auth/login', { email, password });
    const { user: userData, token } = response.data;
    
    localStorage.setItem('token', token);
    setUser(userData);
    setLoading(false);
    
    return userData;
  }

  async function register(name, email, password) {
    const response = await api.post('/auth/register', { name, email, password });
    const { user: userData, token } = response.data;
    
    localStorage.setItem('token', token);
    setUser(userData);
    setLoading(false);
    
    return userData;
  }

  function logout() {
    localStorage.removeItem('token');
    setUser(null);
  }

  async function updateUser(updates) {
    const response = await api.put('/user/profile', updates);
    setUser(response.data.user);
    return response.data.user;
  }

  const value = {
    user,
    loading,
    login,
    register,
    logout,
    updateUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
