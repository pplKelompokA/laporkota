import React, { useState } from "react";
import "./Dashboard.css";
import {
  LayoutDashboard,
  FileText,
  LogOut,
  Search,
  Bell,
  User,
  ThumbsUp,
  ThumbsDown,
  Settings,
  Users,
} from "lucide-react";

const reports = [
  {
    id: 1,
    title: "Jalan Berlubang di Jl. Sudirman",
    description: "Terdapat lubang besar di tengah jalan yang membahayakan pengendara.",
  },
  {
    id: 2,
    title: "Lampu Jalan Mati di Perumahan",
    description: "Beberapa lampu jalan sudah tidak menyala selama 2 minggu.",
  },
];

const menuItems = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard", key: "dashboard" },
  { icon: <FileText size={18} />, label: "Laporan", key: "laporan" },
  { icon: <Users size={18} />, label: "Pengguna", key: "pengguna" },
  { icon: <Settings size={18} />, label: "Pengaturan", key: "pengaturan" },
];

export default function Dashboard() {
  const [activeMenu, setActiveMenu] = useState("dashboard");

  return (
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-container">
          <div className="logo-icon">LK</div>
          <span className="logo-text">LaporKota</span>
        </div>

        <span className="menu-section-label">Navigasi</span>
        <nav className="menu">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`menu-item ${activeMenu === item.key ? "active" : ""}`}
              onClick={() => setActiveMenu(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}

          <div className="menu-divider" />

          <button className="menu-item logout">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">RS</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">Rafayel Salihin</div>
              <div className="sidebar-user-role">Administrator</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input type="text" placeholder="Cari laporan..." />
          </div>

          <div className="topbar-right">
            <div className="user-info">
              <User size={18} />
              <span>Rafayel Salihin</span>
            </div>
            <button className="icon-btn">
              <Bell size={18} />
            </button>
          </div>
        </header>

        {/* Hero */}
        <section className="hero-box" />

        {/* Report List */}
        <section className="report-section">
          <h2>Daftar Laporan</h2>

          <div className="report-list">
            {reports.map((report) => (
              <div className="report-card" key={report.id}>
                <div className="report-header">
                  <div>
                    <h3>{report.title}</h3>
                    <p>{report.description}</p>
                  </div>

                  <div className="report-actions">
                    <button className="reaction-btn">
                      <ThumbsUp size={16} />
                    </button>
                    <button className="reaction-btn">
                      <ThumbsDown size={16} />
                    </button>
                  </div>
                </div>

                <div className="report-footer">
                  <button className="detail-btn">View details</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
