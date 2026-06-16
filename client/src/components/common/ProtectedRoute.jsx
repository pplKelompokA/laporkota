// client/src/components/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  // Jika sedang mengecek token ke backend, tampilkan loading agar tidak langsung dilempar ke login
  if (loading) {
    return <div>Memuat data...</div>; 
  }

  // Jika tidak ada user (belum login/token invalid), lempar ke halaman login
  if (!user) {
    if (location.pathname.startsWith('/admin') || location.pathname.startsWith('/petugas')) {
      return <Navigate to="/admin/login" replace />;
    }
    return <Navigate to="/login" replace />;
  }

  // Jika user tidak memiliki role yang diizinkan
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
    if (user.role === 'petugas') return <Navigate to="/petugas/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  // Jika sudah login, izinkan akses ke halaman
  return children;
};

export default ProtectedRoute;