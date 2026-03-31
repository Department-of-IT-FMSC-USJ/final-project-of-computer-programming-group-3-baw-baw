import { createContext, useContext, useEffect, useMemo, useState } from 'react';

import { api } from '../lib/api';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('bawbaw_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [token, setToken] = useState(() => localStorage.getItem('bawbaw_token'));
  const [authLoading, setAuthLoading] = useState(Boolean(localStorage.getItem('bawbaw_token')));

  const persistSession = (nextToken, nextUser) => {
    setToken(nextToken);
    setUser(nextUser);
    localStorage.setItem('bawbaw_token', nextToken);
    localStorage.setItem('bawbaw_user', JSON.stringify(nextUser));
  };

  const clearSession = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('bawbaw_token');
    localStorage.removeItem('bawbaw_user');
  };

  useEffect(() => {
    const hydrate = async () => {
      if (!token) {
        setAuthLoading(false);
        return;
      }

      try {
        const currentUser = await api.me();
        if (currentUser) {
          setUser(currentUser);
          localStorage.setItem('bawbaw_user', JSON.stringify(currentUser));
        } else {
          clearSession();
        }
      } catch (err) {
        console.error('Session hydration failed:', err);
        clearSession();
      } finally {
        setAuthLoading(false);
      }
    };

    hydrate();
  }, [token]);

  const signup = async (payload) => {
    const response = await api.signup(payload);
    persistSession(response.access_token, response.user);
    return response.user;
  };

  const login = async (payload) => {
    const response = await api.login(payload);
    persistSession(response.access_token, response.user);
    return response.user;
  };

  const logout = () => {
    clearSession();
  };

  const updateUser = async (updatedConfig) => {
    const updated = await api.updateMe(updatedConfig);
    setUser(updated);
    localStorage.setItem('bawbaw_user', JSON.stringify(updated));
    return updated;
  };

  const value = useMemo(
    () => ({
      user,
      token,
      signup,
      login,
      logout,
      updateUser,
      authLoading,
      isAuthenticated: !!token && !!user,
    }),
    [user, token, authLoading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
