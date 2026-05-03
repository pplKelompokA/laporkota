// client/src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth(); // Menggunakan useAuth dari AuthContext

  // Jika sedang mengecek token ke backend, tampilkan loading agar tidak langsung dilempar ke login
  if (loading) {
    return <div>Memuat data...</div>; 
  }

  // Jika tidak ada user (belum login/token invalid), lempar ke halaman login
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Jika sudah login, izinkan akses ke halaman
  return children;
};

export default ProtectedRoute;