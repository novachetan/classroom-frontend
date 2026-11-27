import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { getCurrentUser, loginUser, logoutUser, logoutAllDevices } from '../services/authService';
import { setSessionActive, clearCsrfToken } from '../services/api';
import { clearCourseCache } from '../services/courseService';
import { disconnectSocket } from '../services/socket';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  // Three core states: 'loading' | 'authenticated' | 'unauthenticated' (and 'error' for server/network offline)
  const [authStatus, setAuthStatus] = useState('loading');
  const [user, setUser] = useState(null);
  const [serverError, setServerError] = useState(null);
  const [sessionExpiredNotice, setSessionExpiredNotice] = useState(false);

  // Check the session
  const checkAuth = useCallback(async (forceRefresh = false) => {
    try {
      setAuthStatus('loading');
      setServerError(null);

      const data = await getCurrentUser(forceRefresh);

      if (data?.user) {
        setUser(data.user);
        setAuthStatus('authenticated');
        setSessionActive(true);
      } else {
        setUser(null);
        setAuthStatus('unauthenticated');
        setSessionActive(false);
      }
    } catch (err) {
      const status = err.response?.status;
      if (status === 401 || status === 403) {
        // Expected for unauthenticated visitor or expired session
        setUser(null);
        setAuthStatus('unauthenticated');
        setSessionActive(false);
      } else {
        // Scenario E: Temporary server error or network outage
        setServerError(
          err.response?.data?.message ||
          'Unable to connect to the authentication server. Please check your connection.'
        );
        setAuthStatus('error');
      }
    }
  }, []);

  // Run session check once on startup
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // Listen for session-expired events (dispatched by api.js only when an established session expires)
  useEffect(() => {
    const handleSessionExpired = () => {
      disconnectSocket();
      setUser(null);
      setAuthStatus('unauthenticated');
      setSessionActive(false);
      setSessionExpiredNotice(true);
      clearCourseCache();
    };

    window.addEventListener('auth:session-expired', handleSessionExpired);
    return () => {
      window.removeEventListener('auth:session-expired', handleSessionExpired);
    };
  }, []);

  // Login handler
  const login = useCallback(async (credentials) => {
    setServerError(null);
    const data = await loginUser(credentials);
    if (data?.user) {
      setUser(data.user);
      setAuthStatus('authenticated');
      setSessionActive(true);
      setSessionExpiredNotice(false);
    }
    return data;
  }, []);

  // Logout (single device) handler
  const logout = useCallback(async () => {
    try {
      await logoutUser();
    } finally {
      disconnectSocket();
      setUser(null);
      setAuthStatus('unauthenticated');
      setSessionActive(false);
      setSessionExpiredNotice(false);
      clearCsrfToken();
      clearCourseCache();
    }
  }, []);

  // Logout all devices handler
  const logoutAll = useCallback(async () => {
    try {
      await logoutAllDevices();
    } finally {
      disconnectSocket();
      setUser(null);
      setAuthStatus('unauthenticated');
      setSessionActive(false);
      setSessionExpiredNotice(false);
      clearCsrfToken();
      clearCourseCache();
    }
  }, []);

  const clearSessionExpiredNotice = useCallback(() => {
    setSessionExpiredNotice(false);
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      authStatus,
      isLoading: authStatus === 'loading',
      isAuthenticated: authStatus === 'authenticated',
      isUnauthenticated: authStatus === 'unauthenticated',
      serverError,
      sessionExpiredNotice,
      clearSessionExpiredNotice,
      checkAuth,
      login,
      logout,
      logoutAll,
    }),
    [
      user,
      authStatus,
      serverError,
      sessionExpiredNotice,
      clearSessionExpiredNotice,
      checkAuth,
      login,
      logout,
      logoutAll,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

