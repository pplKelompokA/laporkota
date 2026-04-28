import React from 'react';
import './App.css';
import ReportList from './components/ReportList';

function App() {
  return (
    <div className="app-container">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="logo-icon">L</div>
          <h2>LOGO</h2>
        </div>
        <nav className="sidebar-nav">
          <button className="nav-item active">⊞ Dashboard</button>
          <button className="nav-item">📋 Laporan</button>
        </nav>
        <div className="sidebar-footer">
          <button className="nav-item logout">↪ Logout</button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content">
        {/* Header */}
        <header className="header">
          <div className="search-bar">
            <span>🔍</span>
            <input type="text" placeholder="Cari laporan..." />
          </div>
          <div className="user-profile">
            <button className="notif-btn">🔔<span className="dot"></span></button>
            <div className="profile-info">
              <div className="profile-text">
                <strong>User</strong>
                <span>Warga</span>
              </div>
              <div className="profile-avatar">A</div>
            </div>
          </div>
        </header>
        
        {/* Table Area */}
        <main className="content-area">
          <ReportList />
        </main>
      </div>
    </div>
  );
}

export default App;