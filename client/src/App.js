import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './App.css';

// ── Context Providers ─────────────────────────────────────
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// ── Components ────────────────────────────────────────────
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// ── Pages ─────────────────────────────────────────────────
import LoginPage from './pages/LoginPage';
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';

// ── Placeholder Pages ─────────────────────────────────────
const AdminDashboard = () => <div style={{ padding: 40 }}>Admin Dashboard</div>;
const PetugasDashboard = () => <div style={{ padding: 40 }}>Petugas Dashboard</div>;

const pageTitles = {
  '/': 'Dashboard',
  '/laporan': 'Laporan',
};

// Layout untuk halaman yang membutuhkan Sidebar dan TopBar
function MainLayout() {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Dashboard';
  const showSearch = !['/laporan', '/'].includes(location.pathname);

  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <TopBar pageTitle={pageTitle} showSearch={showSearch} />
        {/* Opsional: Tampilkan Navbar notifikasi di sini atau gabungkan ke TopBar nantinya */}
        <Navbar />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<UserDashboard />} />
            <Route path="/laporan" element={<LaporanPage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <AuthProvider>
        <NotificationProvider>
          {/* Toast Container dipasang di luar Routes agar selalu muncul */}
          <ToastContainer position="top-right" newestOnTop />
          <Routes>
            {/* ── Halaman publik ─────────────────────────── */}
            <Route path="/login" element={<LoginPage />} />

            {/* ── Halaman Admin (hanya role 'admin') ─────── */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              {/* Tambahkan route admin lain di sini */}
            </Route>

            {/* ── Halaman Petugas (hanya role 'petugas') ─── */}
            <Route element={<ProtectedRoute allowedRoles={['petugas']} />}>
              <Route path="/petugas/dashboard" element={<PetugasDashboard />} />
              {/* Tambahkan route petugas lain di sini */}
            </Route>

            {/* ── Halaman Warga / Halaman yang butuh Layout ─ */}
            {/* Note: Jika UserDashboard dan LaporanPage butuh proteksi, bungkus dengan ProtectedRoute di sini */}
            <Route 
              path="/*" 
              element={
                <ProtectedRoute>
                  <MainLayout />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </NotificationProvider>
      </AuthProvider>
    </Router>
  );
}