import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, ClipboardList, PlusCircle } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2 className="logo-text">LaporKota</h2>
      </div>
      
      <div className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <Home size={20} className="nav-icon" />
          <span>Beranda</span>
        </NavLink>
        <NavLink to="/laporanku" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <ClipboardList size={20} className="nav-icon" />
          <span>Riwayat Laporan</span>
        </NavLink>
        <NavLink to="/buat-laporan" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <PlusCircle size={20} className="nav-icon" />
          <span>Buat Laporan</span>
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
