import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';
import NotFoundPage from './pages/NotFoundPage';

const pageTitles = {
  '/dashboard': 'Dashboard',
  '/laporan': 'Laporan',
};

const KNOWN_ROUTES = ['/', '/dashboard', '/laporan'];

function AppContent() {
  const location = useLocation();
  const isKnownRoute = KNOWN_ROUTES.includes(location.pathname);
  const pageTitle = pageTitles[location.pathname] || 'Dashboard';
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
        <div className="page-content">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/dashboard" element={<UserDashboard />} />
            <Route path="/laporan" element={<LaporanPage />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
