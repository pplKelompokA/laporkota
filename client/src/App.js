import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import './App.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import UserDashboard from './pages/UserDashboard';
import LaporanPage from './pages/LaporanPage';

function App() {
  return (
    <Router>
      <div className="layout-container">
        <Sidebar />
        <div className="main-content">
          <TopBar />
          <div className="page-content">
            <Routes>
              <Route path="/" element={<UserDashboard />} />
              <Route path="/laporan" element={<LaporanPage />} />
            </Routes>
          </div>
        </div>
      </div>
    </Router>
  );
}

export default App;
