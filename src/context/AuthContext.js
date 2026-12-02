import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import axios from 'axios';
import { API_URL } from '../config/api';

const AuthContext = createContext();
const REQUEST_TIMEOUT_MS = 15000;
const BUILD_GOOGLE_CLIENT_ID = (process.env.REACT_APP_GOOGLE_CLIENT_ID || '').trim();

const getApiErrorMessage = (error, fallback) => {
  const responseData = error.response?.data;
  if (error.response?.status === 503) {
    return (
      responseData?.message ||
      'The API deployment is unavailable (HTTP 503). Check the backend deployment and database connection.'
    );
  }

  if (error.code === 'ECONNABORTED') {
    return 'The API request timed out. Check the backend deployment and try again.';
  }

  if (!error.response && error.request) {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return 'You appear to be offline. Check your internet connection and try again.';
    }
    return 'Cannot reach the API. Check the frontend API URL and backend deployment.';
  }

  return (
    responseData?.message ||
    responseData?.error ||
    responseData?.errors?.[0]?.message ||
    fallback
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [googleClientId, setGoogleClientId] = useState(BUILD_GOOGLE_CLIENT_ID);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    delete axios.defaults.headers.common['Authorization'];
  }, []);

  const fetchUser = useCallback(async () => {
    try {
      const response = await axios.get(`${API_URL}/auth/me`, {
        timeout: REQUEST_TIMEOUT_MS
      });
      setUser(response.data.user);
    } catch (error) {
      console.error('Error fetching user:', error);
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      fetchUser();
    } else {
      setLoading(false);
    }
  }, [token, fetchUser]);

  useEffect(() => {
    if (BUILD_GOOGLE_CLIENT_ID) return;

    let isMounted = true;
    axios
      .get(`${API_URL}/auth/config`, { timeout: 8000 })
      .then((response) => {
        const remoteClientId = (response.data?.googleClientId || '').trim();
        if (isMounted && remoteClientId) {
          setGoogleClientId(remoteClientId);
        }
      })
      .catch(() => {
        // Non-blocking fallback when config endpoint is unreachable
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const applySession = (newToken, userData) => {
    localStorage.setItem('token', newToken);
    axios.defaults.headers.common['Authorization'] = `Bearer ${newToken}`;
    setToken(newToken);
    setUser(userData);
  };

  const login = async (email, password) => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/login`,
        { email, password },
        { timeout: REQUEST_TIMEOUT_MS }
      );
      const { token: newToken, user: userData } = response.data;
      applySession(newToken, userData);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, 'Login failed')
      };
    }
  };

  const register = async (name, email, password, category) => {
    try {
      const response = await axios.post(
        `${API_URL}/auth/register`,
        { name, email, password, category },
        { timeout: REQUEST_TIMEOUT_MS }
      );
      const { token: newToken, user: userData } = response.data;
      applySession(newToken, userData);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, 'Registration failed')
      };
    }
  };

  const googleLogin = async (payload) => {
    try {
      const body =
        typeof payload === 'string'
          ? { credential: payload }
          : payload;
      const response = await axios.post(
        `${API_URL}/auth/google`,
        body,
        { timeout: REQUEST_TIMEOUT_MS }
      );
      const { token: newToken, user: userData } = response.data;
      applySession(newToken, userData);
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: getApiErrorMessage(error, 'Google login failed')
      };
    }
  };

  const value = {
    user,
    loading,
    googleClientId,
    login,
    register,
    googleLogin,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'admin'
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
