import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Komponen & Context
import { NotificationProvider } from './context/NotificationContext';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

// Halaman (Langsung di dalam folder pages)
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';
import DetailLaporanPage from './pages/warga/DetailLaporanPage';

const pageTitles = {
  '/': 'Dashboard',
  '/laporan': 'Daftar Laporan',
};

function AppContent() {
  const location = useLocation();
  
  // Deteksi dinamis untuk judul halaman detail
  const isDetailPage = location.pathname.startsWith('/laporan/');
  const pageTitle = isDetailPage ? 'Detail Laporan' : (pageTitles[location.pathname] || 'Dashboard');
  const showSearch = !['/laporan', '/'].includes(location.pathname);

  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <TopBar pageTitle={pageTitle} showSearch={showSearch} />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<UserDashboard />} />
            <Route path="/laporan" element={<LaporanPage />} />
            <Route path="/laporan/:id" element={<DetailLaporanPage />} /> 
          </Routes>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <NotificationProvider>
      <Router>
        <AppContent />
      </Router>
      <ToastContainer position="top-right" />
    </NotificationProvider>
  );
}

export default App;