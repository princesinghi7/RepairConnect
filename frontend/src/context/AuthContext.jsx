import { createContext, useContext, useEffect, useState } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);
// API interceptor returns the envelope directly: { success, message, data: { user } }.
const extractUser = (response) => response?.data?.user ?? response?.user ?? response?.data?.data?.user ?? null;

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    api.get('/auth/me')
      .then((response) => { if (active) setUser(extractUser(response)); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  const login = async (credentials) => {
    const response = await api.post('/auth/login', {
      email: credentials.email.trim().toLowerCase(),
      password: credentials.password,
    });
    const nextUser = extractUser(response);
    if (!nextUser) throw new Error('The server signed in but did not return a user profile. Check the backend response.');
    setUser(nextUser);
    return nextUser;
  };

  const register = async (details) => {
    const response = await api.post('/auth/register', { ...details, email: details.email.trim().toLowerCase() });
    const nextUser = extractUser(response);
    if (!nextUser) throw new Error('Account created but the server did not return a user profile.');
    setUser(nextUser);
    return nextUser;
  };

  const logout = async () => {
    try { await api.post('/auth/logout'); } finally { setUser(null); }
  };

  return <AuthContext.Provider value={{ user, loading, login, register, logout }}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
