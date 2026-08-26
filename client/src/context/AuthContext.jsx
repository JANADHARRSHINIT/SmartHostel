import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../utils/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Load user profile on startup if token exists
  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const res = await api.get('/auth/me');
          setUser(res.data);
        } catch (err) {
          console.error('Invalid token or session expired');
          localStorage.removeItem('token');
          setUser(null);
        }
      }
      setLoading(false);
    };

    checkLoggedIn();
  }, []);

  // Login handler
  const login = async (emailOrId, password) => {
    try {
      setError(null);
      const res = await api.post('/auth/login', { emailOrId, password });
      const { token } = res.data;
      localStorage.setItem('token', token);
      
      // Fetch full user profile
      const profileRes = await api.get('/auth/me');
      setUser(profileRes.data);
      return profileRes.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Login failed. Please check credentials.';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  // Register handler (students only)
  const register = async (studentData) => {
    try {
      setError(null);
      const res = await api.post('/auth/register', studentData);
      const { token } = res.data;
      localStorage.setItem('token', token);

      // Fetch full user profile
      const profileRes = await api.get('/auth/me');
      setUser(profileRes.data);
      return profileRes.data;
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Registration failed.';
      setError(errMsg);
      throw new Error(errMsg);
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    setError(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, login, register, logout, setUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
