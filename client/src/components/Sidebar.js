import React from 'react';
import { LayoutDashboard, FileText } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2>LOGO</h2>
      </div>
      
      <div className="sidebar-nav">
        <a href="/" className="nav-item active">
          <LayoutDashboard size={20} className="nav-icon" />
          <span>Dashboard</span>
        </a>
        <a href="/laporan" className="nav-item">
          <FileText size={20} className="nav-icon" />
          <span>Laporan</span>
        </a>
      </div>
    </div>
  );
};

export default Sidebar;
