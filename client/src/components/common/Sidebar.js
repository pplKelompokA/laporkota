import React from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from '../../context/AuthContext';
import { 
  Home, 
  ClipboardList, 
  PlusCircle, 
  BookOpen, 
  LayoutDashboard, 
  FileText, 
  Users, 
  BarChart2, 
  Folder, 
  UserCheck, 
  History,
  List
} from "lucide-react";
import '../../styles/Sidebar.css';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { user } = useAuth();
  const location = useLocation();

  const role = user?.role;
  const isAdmin = role === "admin" || role === "ROLE-03";

  // Elegant menu items mapped to roles
  const menuItems = isAdmin
    ? [
        { id: "dashboard", label: "Dashboard Admin", path: "/admin", icon: <LayoutDashboard size={18} /> },
        { id: "manajemen-laporan", label: "Manajemen Laporan", path: "/manajemen-laporan", icon: <FileText size={18} /> },
        { id: "manajemen-petugas", label: "Petugas", path: "/manajemen-petugas", icon: <Users size={18} /> },
        { id: "statistik", label: "Statistik", path: "/admin-dashboard", icon: <BarChart2 size={18} /> },
        { id: "kategori", label: "Kategori", path: "/kategori", icon: <Folder size={18} /> },
        { id: "manajemen-user", label: "Daftar Pengguna", path: "/admin/users", icon: <UserCheck size={18} /> },
        { id: "login-logs", label: "Log Aktivitas Login", path: "/admin/login-logs", icon: <History size={18} /> },
      ]
    : [
        { id: "beranda", label: "Beranda", path: "/dashboard", icon: <Home size={18} /> },
        { id: "daftar-laporan", label: "Daftar Laporan", path: "/laporan", icon: <List size={18} /> },
        { id: "laporanku", label: "Riwayat Laporan", path: "/laporanku", icon: <ClipboardList size={18} /> },
        { id: "buat-laporan", label: "Buat Laporan", path: "/buat-laporan", icon: <PlusCircle size={18} /> },
        { id: "panduan", label: "Panduan & FAQ", path: "/panduan", icon: <BookOpen size={18} /> },
      ];

  const handleMenuClick = () => {
    if (window.innerWidth < 768 && toggleSidebar) {
      toggleSidebar();
    }
  };

  return (
    <>
      <div className={`sidebar ${isOpen ? "open" : ""}`}>
        <div className="sidebar-header">
          <h1>LaporKota</h1>
          <button className="close-btn" onClick={toggleSidebar}>×</button>
        </div>

        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path || 
              (item.path !== "/admin" && item.path !== "/dashboard" && location.pathname.startsWith(item.path + '/'));
            return (
              <Link
                key={item.id}
                to={item.path}
                className={`nav-item ${isActive ? "active" : ""}`}
                onClick={handleMenuClick}
              >
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <p>© 2026 LaporKota</p>
        </div>
      </div>
      {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
    </>
  );
};

export default Sidebar;
