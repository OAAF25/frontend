import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api/client';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .finally(() => setLoading(false));
  }, []);

  async function login(email, password) {
    const res = await api.post('/auth/login', { email, password });
    setUser(res.data.user);
    return res.data;
  }

  async function signup(payload) {
    const res = await api.post('/auth/signup', payload);
    return res.data;
  }

  async function verifyEmail(email, otp) {
    const res = await api.post('/auth/verify-email', { email, otp });
    setUser(res.data.user);
    return res.data;
  }

  async function resendOtp(email) {
    const res = await api.post('/auth/resend-otp', { email });
    return res.data;
  }

  async function logout() {
    await api.post('/auth/logout');
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, verifyEmail, resendOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
