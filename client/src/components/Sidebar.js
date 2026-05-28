import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutGrid, FileText, PlusCircle } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2 className="logo-text">LOGO</h2>
      </div>
      
      <div className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <LayoutGrid size={20} className="nav-icon" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/laporan" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <FileText size={20} className="nav-icon" />
          <span>Laporan</span>
        </NavLink>
        <NavLink to="/buat-laporan" className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}>
          <PlusCircle size={20} className="nav-icon" />
          <span>Pelaporan Warga</span>
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
