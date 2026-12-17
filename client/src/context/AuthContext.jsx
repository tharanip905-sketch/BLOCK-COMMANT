import React, { createContext, useContext, useEffect, useState } from 'react';
import { apiRequest, setStoredToken } from '../api/client.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    apiRequest('/api/auth/me')
      .then((res) => {
        if (active) setUser(res.user || null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const login = async (email, password, rememberMe = true) => {
    const res = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: { email, password, rememberMe }
    });
    setStoredToken(res.token, rememberMe);
    setUser(res.user);
    return res.user;
  };

  const register = async (username, email, password, confirmPassword) => {
    const res = await apiRequest('/api/auth/register', {
      method: 'POST',
      body: { username, email, password, confirmPassword }
    });
    setStoredToken(res.token, true);
    setUser(res.user);
    return res.user;
  };

  const logout = async () => {
    await apiRequest('/api/auth/logout', { method: 'POST' }).catch(() => {});
    setStoredToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
