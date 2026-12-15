import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../services/api';

const AuthContext = createContext(null);

const readStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user'));
  } catch {
    return null;
  }
};

export function AuthProvider({ children }) {
  // Restored from localStorage on load, so a page reload keeps the session.
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(() => api.getToken());

  const logout = useCallback(() => {
    api.clearSession();
    setUser(null);
    setToken(null);
  }, []);

  // Session expired mid-use (api.js cleared storage on a protected 401):
  // sync React state so the ProtectedRoute gate shows the login view.
  useEffect(() => {
    api.onUnauthorized(() => {
      setUser(null);
      setToken(null);
    });
    return () => api.onUnauthorized(null);
  }, []);

  const persist = useCallback((data) => {
    // API shape: { success, data: { token, user } } -> response.data.data.token
    const { token: newToken, user: newUser } = data.data;
    api.saveSession(newToken, newUser);
    setToken(newToken);
    setUser(newUser);
    return newUser;
  }, []);

  const login = useCallback(async (credentials) => persist(await api.login(credentials)), [persist]);
  const register = useCallback(async (details) => persist(await api.register(details)), [persist]);

  const value = useMemo(
    () => ({ user, token, login, register, logout }),
    [user, token, login, register, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within <AuthProvider>');
  return ctx;
}
