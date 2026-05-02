import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';
import BuatLaporan from './pages/BuatLaporan';
import DetailLaporan from './pages/DetailLaporan';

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
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" />} />
        <Route path="/dashboard" element={
          <AppLayout title="Dashboard">
            <UserDashboard />
          </AppLayout>
        } />
        <Route path="/laporan" element={
          <AppLayout title="Daftar Laporan">
            <LaporanPage />
          </AppLayout>
        } />
        <Route path="/buat-laporan" element={
          <AppLayout title="Buat Laporan">
            <BuatLaporan />
          </AppLayout>
        } />
        <Route path="/laporan/:id" element={
          <AppLayout title="Detail Laporan">
            <DetailLaporan />
          </AppLayout>
        } />
      </Routes>
    </Router>
  );
}

export default App;