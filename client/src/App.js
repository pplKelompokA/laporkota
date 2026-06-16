import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from './components/common/Sidebar';
import TopBar from './components/common/TopBar';
import ProtectedRoute from './components/common/ProtectedRoute';
import Navbar from './components/common/Navbar';
import './App.css';

import Dashboard from './pages/admin/Dashboard';
import Statistik from './pages/admin/AdminDashboard';
import ManajemenLaporan from './pages/admin/ManajemenLaporan';
import ManajemenPetugas from './pages/admin/ManajemenPetugas';
import FormLaporan from './pages/warga/FormLaporan';
import ManajemenKategori from './pages/admin/ManajemenKategori';

// ── Pages ─────────────────────────────────────────────────
import LoginPage from './pages/auth/LoginPage';
import UserDashboard from './pages/warga/UserDashboard';
import LaporanPage from './pages/warga/LaporanPage';
import BuatLaporan from './pages/warga/BuatLaporan';
import DetailLaporan from './pages/warga/DetailLaporan';
import EditLaporan from './pages/warga/EditLaporan';
import Register from './pages/auth/Register';
import { AuthProvider } from './context/AuthContext';
import Laporanku from './pages/warga/Laporanku';
import PanduanFAQ from './pages/warga/PanduanFAQ';
import AdminDashboard from './pages/admin/AdminDashboard';
import PetugasDashboard from './pages/petugas/PetugasDashboard';
import AddUserPage from './pages/admin/AddUser';
import UserListPage from './pages/admin/UserList';
import LoginLogPage from './pages/admin/LoginLog';


function AppLayout({ children, title }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="layout-container">
      <Sidebar isOpen={isSidebarOpen} toggleSidebar={toggleSidebar} />
      <div className="main-content">
        <TopBar pageTitle={title} onToggleSidebar={toggleSidebar} />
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
        <ToastContainer
            position="top-right"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop={true}
            closeOnClick
            rtl={false}
            pauseOnFocusLoss
            draggable
            pauseOnHover
            theme="light"
        />
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/login/internal" element={<LoginPage />} />
          <Route path="/register" element={<Register />} />
          
          <Route path="/" element={<Navigate to="/dashboard" />} />
          
          <Route path="/dashboard" element={
            <AppLayout title="Beranda">
              <UserDashboard />
            </AppLayout>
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
            <AppLayout title="Daftar Laporan">
              <LaporanPage />
            </AppLayout>
          } />
          
          <Route path="/buat-laporan" element={
            <ProtectedRoute>
              <AppLayout title="Buat Laporan">
                <BuatLaporan />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/laporan/:id" element={
            <AppLayout title="Detail Laporan">
              <DetailLaporan />
            </AppLayout>
          } />
          
          <Route path="/laporan/:id/edit" element={
            <ProtectedRoute>
              <AppLayout title="Edit Laporan">
                <EditLaporan />
              </AppLayout>
            </ProtectedRoute>
          } />
          {/* Admin & Petugas routes from Shafa_Branch */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <AppLayout title="Dashboard Admin">
                <Dashboard />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin/manajemen" element={
            <ProtectedRoute>
              <AppLayout title="Manajemen Laporan">
                <ManajemenLaporan />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/manajemen-laporan" element={
            <ProtectedRoute>
              <AppLayout title="Manajemen Laporan">
                <ManajemenLaporan />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/petugas" element={
            <ProtectedRoute>
              <AppLayout title="Manajemen Petugas">
                <ManajemenPetugas />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/manajemen-petugas" element={
            <ProtectedRoute>
              <AppLayout title="Manajemen Petugas">
                <ManajemenPetugas />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/kategori" element={
            <ProtectedRoute>
              <AppLayout title="Manajemen Kategori">
                <ManajemenKategori />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/kategori" element={
            <ProtectedRoute>
              <AppLayout title="Manajemen Kategori">
                <ManajemenKategori />
              </AppLayout>
            </ProtectedRoute>
          } />

          <Route path="/admin/statistik" element={
            <ProtectedRoute>
              <AppLayout title="Statistik & Analisis">
                <AdminDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin-dashboard" element={
            <ProtectedRoute>
              <AppLayout title="Statistik & Analisis">
                <AdminDashboard />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/laporan/buat" element={
            <ProtectedRoute>
              <AppLayout title="Buat Laporan">
                <FormLaporan />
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