import { createContext, useContext, useState } from 'react';
import api from '../api/client';

const AdminAuthContext = createContext(null);
const STORAGE_KEY = 'oaa_admin_cached';

/**
 * Kept entirely separate from AuthContext (customer login) — same split
 * the PHP backend enforces with its two session keys, so an admin and a
 * customer session can never collide.
 */
export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY));
    } catch {
      return null;
    }
  });

  async function login(email, password) {
    const res = await api.post('/admin/login', { email, password });
    setAdmin(res.data.admin);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(res.data.admin));
    return res.data;
  }

  async function logout() {
    await api.post('/admin/logout');
    setAdmin(null);
    localStorage.removeItem(STORAGE_KEY);
  }

  return (
    <AdminAuthContext.Provider value={{ admin, login, logout }}>
      {children}
    </AdminAuthContext.Provider>
  );
}

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}
