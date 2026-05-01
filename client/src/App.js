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

<<<<<<< Harits_Branch
// 1. Import Provider dan Navbar (Pastikan file-file ini sudah kamu buat)
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import React from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
  

function App() {
  // Test pop-up toast
  // const testToast = () => toast.info('Tes notifikasi');
  return (
    // 2. Bungkus seluruh aplikasi dengan NotificationProvider
    <NotificationProvider>
      <div className="App">
        
        {/* 3. Letakkan Navbar di bagian paling atas */}
        <Navbar />

        <header className="App-header">
          {/* Buat cek Pop up Toast (bisa dihapus nanti) */}
          {/* <button onClick={testToast} style={{margin:10}}>Tes Toast</button> */}
          <img src={logo} className="App-logo" alt="logo" />
          <p>
            Edit <code>src/App.js</code> and save to reload.
            <br />
            Lonceng notifikasi sekarang sudah aktif di Navbar!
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
        <ToastContainer position="top-right" newestOnTop />
      </div>
    </NotificationProvider>
=======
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
>>>>>>> main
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

// Test