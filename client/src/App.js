import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';

const pageTitles = {
  '/': 'Dashboard',
  '/laporan': 'Laporan',
};

function AppContent() {
  const location = useLocation();
  const pageTitle = pageTitles[location.pathname] || 'Dashboard';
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
