import React, { useState } from "react";
import { Link } from "react-router-dom";
import "../styles/Sidebar.css";

const Sidebar = ({ isOpen, toggleSidebar }) => {
    const [activeMenu, setActiveMenu] = useState("dashboard");

    const menuItems = [
        { id: "dashboard", label: "Dashboard", path: "/dashboard", icon: "📊" },
        { id: "admin-dashboard", label: "Statistik", path: "/admin-dashboard", icon: "📈" },
      ];

    const handleMenuClick = (id) => {
        setActiveMenu(id);
        if (window.innerWidth < 768) {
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
                        if (item.path.startsWith("/")) {
                            return (
                                <Link
                                    key={item.id}
                                    to={item.path}
                                    className={`nav-item ${activeMenu === item.id ? "active" : ""}`}
                                    onClick={() => handleMenuClick(item.id)}
                                    data-testid={item.testid}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    <span className="nav-label">{item.label}</span>
                                </Link>
                            );
                        } else {
                            return (
                                <a
                                    key={item.id}
                                    href={item.path}
                                    className={`nav-item ${activeMenu === item.id ? "active" : ""}`}
                                    onClick={() => handleMenuClick(item.id)}
                                    data-testid={item.testid}
                                >
                                    <span className="nav-icon">{item.icon}</span>
                                    <span className="nav-label">{item.label}</span>
                                </a>
                            );
                        }
                    })}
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
