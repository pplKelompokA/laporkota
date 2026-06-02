import React from "react";
import { Link, useLocation } from "react-router-dom";
import "../styles/Sidebar.css";

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const location = useLocation();

    const menuItems = [
        { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: "📊" },
        { id: "manajemen-laporan", label: "Manajemen", path: "/manajemen-laporan", icon: "📋" },
        { id: "manajemen-petugas", label: "Petugas", path: "/manajemen-petugas", icon: "👤" },
        { id: "admin-dashboard", label: "Statistik", path: "/admin-dashboard", icon: "📈" },
        { label: "Kategori",  path: "/admin/kategori" },
    ];

    const handleMenuClick = () => {
        if (window.innerWidth < 768) toggleSidebar();
    };

    return (
        <>
            <div className={`sidebar ${isOpen ? "open" : ""}`}>
                <div className="sidebar-header">
                    <h1>LaporKota</h1>
                    <button className="close-btn" onClick={toggleSidebar}>×</button>
                </div>

                <nav className="sidebar-nav">
                    {menuItems.map((item) => (
                        <Link
                            key={item.id}
                            to={item.path}
                            className={`nav-item ${location.pathname === item.path ? "active" : ""}`}
                            onClick={handleMenuClick}
                        >
                            <span className="nav-icon">{item.icon}</span>
                            <span className="nav-label">{item.label}</span>
                        </Link>
                    ))}
                </nav>

                <div className="sidebar-footer">
                    <p>© 2024 LaporKota</p>
                </div>
            </div>
            {isOpen && <div className="sidebar-overlay" onClick={toggleSidebar}></div>}
        </>
    );
};

export default Sidebar;