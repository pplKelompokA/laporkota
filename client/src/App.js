import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Komponen & Context
import { NotificationProvider } from './context/NotificationContext';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';

// Halaman
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';
import NotFoundPage from './pages/NotFoundPage';
import DetailLaporanPage from './pages/warga/DetailLaporanPage';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/laporan': 'Daftar Laporan',
};

const KNOWN_ROUTES = ['/', '/dashboard', '/laporan'];

function AppContent() {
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
<<<<<<< HEAD
    <div className="App">
      <header className="App-header">
        <img src={logo} className="App-logo" alt="logo" />
        <p>
          Edit <code>src/App.js</code> and save to reload
        </p>
        <a
          className="App-link"
          href="https://reactjs.org"
          target="_blank"
          rel="noopener noreferrer"
        >
          Learn React
        </a>
      </header>
=======
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <TopBar pageTitle={pageTitle} showSearch={showSearch} />
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/laporan" element={<LaporanPage />} />
            <Route path="/laporan/:id" element={<DetailLaporanPage />} />
          </Routes>
        </div>
      </div>
>>>>>>> ba45b68736c1e4a52902d9e6e5a486dbc7902471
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