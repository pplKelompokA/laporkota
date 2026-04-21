import React from 'react';
import { NavLink } from 'react-router-dom';
import { LayoutDashboard, FileText } from 'lucide-react';
import './Sidebar.css';

const Sidebar = () => {
  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        <h2>LOGO</h2>
      </div>
      
      <div className="sidebar-nav">
        <NavLink to="/dashboard" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={20} className="nav-icon" />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/laporan" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <FileText size={20} className="nav-icon" />
          <span>Laporan</span>
        </NavLink>
      </div>
    </div>
  );
};

export default Sidebar;
