import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import 'react-toastify/dist/ReactToastify.css';

// ── Pages ─────────────────────────────────────────────────
import LoginPage from './pages/LoginPage';
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';
import BuatLaporan from './pages/BuatLaporan';
import DetailLaporan from './pages/DetailLaporan';
import EditLaporan from './pages/EditLaporan';
import Login from './pages/Login';
import Register from './pages/Register';
import LoginAdminPetugas from './pages/auth/LoginAdminPetugas';
import { AuthProvider } from './context/AuthContext';
import Laporanku from './pages/Laporanku';
import PanduanFAQ from './pages/PanduanFAQ';
import AdminDashboard from './pages/AdminDashboard';
import PetugasDashboard from './pages/petugas/PetugasDashboard';
import AddUserPage from './pages/admin/AddUser';
import UserListPage from './pages/admin/UserList';
import LoginLogPage from './pages/admin/LoginLog';


function AppLayout({ children, title }) {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <TopBar pageTitle={title} />
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login/petugas" element={<LoginAdminPetugas onLogin={(user) => console.log('Logged in as:', user)} />} />
          <Route path="/login/admin" element={<LoginAdminPetugas onLogin={(user) => console.log('Logged in as:', user)} />} />
          
          <Route path="/" element={<Navigate to="/dashboard" />} />
          
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <AppLayout title="Beranda">
                <UserDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/laporanku" element={
            <ProtectedRoute>
              <AppLayout title="Riwayat Laporan">
                <Laporanku />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/panduan" element={
            <ProtectedRoute>
              <AppLayout title="Panduan & FAQ">
                <PanduanFAQ />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/laporan" element={
            <ProtectedRoute>
              <AppLayout title="Daftar Laporan">
                <LaporanPage />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/buat-laporan" element={
            <ProtectedRoute>
              <AppLayout title="Buat Laporan">
                <BuatLaporan />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/laporan/:id" element={
            <ProtectedRoute>
              <AppLayout title="Detail Laporan">
                <DetailLaporan />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/laporan/:id/edit" element={
            <ProtectedRoute>
              <AppLayout title="Edit Laporan">
                <EditLaporan />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin" element={
            <ProtectedRoute>
              <AppLayout title="Admin Dashboard">
                <AdminDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          {/* ── RUTE MANAJEMEN USER (Tombol Hapus akan ada di UserListPage) ── */}
          <Route path="/admin/users" element={
            <ProtectedRoute>
              <AppLayout title="Daftar Admin & Petugas">
                <UserListPage />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/users/add" element={
            <ProtectedRoute>
              <AppLayout title="Tambah Akun Baru">
                <AddUserPage />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/login-logs" element={
            <ProtectedRoute>
              <AppLayout title="Log Aktivitas Login">
                <LoginLogPage />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/petugas" element={
            <ProtectedRoute>
              <PetugasDashboard />
            </ProtectedRoute>
          } />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;