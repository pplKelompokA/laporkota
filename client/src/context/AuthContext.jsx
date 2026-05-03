// client/src/context/AuthContext.jsx
// Global state untuk data user yang sedang login

import { createContext, useContext, useEffect, useState } from 'react';
import { getMe, logoutUser } from '../services/authService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(null);
  const [loading, setLoading] = useState(true); // cek token saat app pertama buka

  // Saat app dimuat, cek apakah masih ada sesi aktif
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }

    getMe()
      .then((u) => setUser(u))
      .catch(() => {
        // Token expired / invalid — bersihkan storage
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      })
      .finally(() => setLoading(false));
  }, []);

  /**
   * Dipanggil setelah login berhasil dari LoginPage
   * @param {{ token: string, user: object }} authData
   */
  const login = (authData) => {
    localStorage.setItem('token', authData.token);
    localStorage.setItem('user',  JSON.stringify(authData.user));
    setUser(authData.user);
  };

  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
};