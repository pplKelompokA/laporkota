import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// ── Context Providers ─────────────────────────────────────
import { AuthProvider } from './context/AuthContext';
import { NotificationProvider } from './context/NotificationContext';

// ── Components ────────────────────────────────────────────
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';

// ── Pages ─────────────────────────────────────────────────
import LoginPage from './pages/LoginPage';
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';
import NotFoundPage from './pages/NotFoundPage';
import DetailLaporanPage from './pages/warga/DetailLaporanPage';

// ── Petugas Pages ─────────────────────────────────────────
import PetugasDashboardPage from './pages/petugas/PetugasDashboard';

// ── Placeholder Pages ─────────────────────────────────────
const AdminDashboard = () => <div style={{ padding: 40 }}>Admin Dashboard</div>;

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/laporan': 'Daftar Laporan',
};

const KNOWN_ROUTES = ['/', '/dashboard', '/laporan'];

// Layout untuk halaman yang membutuhkan Sidebar dan TopBar
function MainLayout() {
  const location = useLocation();

  const isDetailPage = location.pathname.startsWith('/laporan/');
  const isKnownRoute = KNOWN_ROUTES.includes(location.pathname) || isDetailPage;
  const pageTitle = isDetailPage
    ? 'Detail Laporan'
    : (pageTitles[location.pathname] || 'Dashboard');
  const showSearch = !['/laporan', '/dashboard'].includes(location.pathname);

  // Route tidak dikenal → 404
  if (!isKnownRoute) {
    return <NotFoundPage />;
  }

  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <TopBar pageTitle={pageTitle} showSearch={showSearch} />
        <Navbar />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/laporan" element={<LaporanPage />} />
            <Route path="/laporan/:id" element={<DetailLaporanPage />} />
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
          <ToastContainer position="top-right" newestOnTop />
          <Routes>
            {/* ── Halaman publik ─────────────────────────── */}
            <Route path="/login" element={<LoginPage />} />

            {/* ── Halaman Admin (hanya role 'admin') ─────── */}
            <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
            </Route>

            {/* ── Halaman Petugas (hanya role 'petugas') ─── */}
            <Route element={<ProtectedRoute allowedRoles={['petugas']} />}>
              <Route path="/petugas/dashboard" element={<PetugasDashboardPage />} />
            </Route>

            {/* ── Halaman Warga / Halaman yang butuh Layout ─ */}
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
