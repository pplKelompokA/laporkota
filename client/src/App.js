import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import './App.css';

import Dashboard from "./pages/Dashboard";
import Statistik from "./pages/Statistik";
import ManajemenLaporan from "./pages/ManajemenLaporan";
import ManajemenPetugas from "./pages/ManajemenPetugas";
import FormLaporan from "./pages/FormLaporan";
import ManajemenKategori from "./pages/ManajemenKategori";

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
                <Statistik />
              </AppLayout>
            </ProtectedRoute>
          } />
          
          <Route path="/admin-dashboard" element={
            <ProtectedRoute>
              <AppLayout title="Statistik & Analisis">
                <Statistik />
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