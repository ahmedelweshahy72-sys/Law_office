import React, { createContext, useContext, useState, useEffect } from 'react';
import { authAPI } from '../utils/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (process.env.REACT_APP_DISABLE_AUTH === 'true') {
      setUser({ id: 'dev-user', name: 'Dev User', role: 'admin' });
      setLoading(false);
      return;
    }

    const token = localStorage.getItem('token');
    if (token) {
      authAPI.getMe()
        .then(data => setUser(data))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (email, password) => {
    if (process.env.REACT_APP_DISABLE_AUTH === 'true') {
      const fakeData = { user: { id: 'dev-user', name: 'Dev User', role: 'admin' }, token: 'dev-token' };
      localStorage.setItem('token', fakeData.token);
      setUser(fakeData.user);
      return fakeData;
    }

    const data = await authAPI.login({ email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
