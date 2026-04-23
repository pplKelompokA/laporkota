<<<<<<< HEAD
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/dashboard" element={<Dashboard />} />
      </Routes>
    </Router>
  );
=======
import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import AdminDashboard from "./pages/AdminDashboard";
import "./App.css";

function App() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    return (
        <Router>
            <div className="app-container">
                <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
                <div className="app-main">
                    <header className="app-header">
                        <button className="menu-btn" onClick={toggleSidebar}>
                            ☰
                        </button>
                        <h2>LaporKota - Sistem Pelaporan Kota</h2>
                        <div className="header-actions">
                            <button className="profile-btn">👤</button>
                        </div>
                    </header>
                    <main className="app-content">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/admin-dashboard" element={<AdminDashboard />} />
                            {/* Route tambahan bisa ditambahkan di sini */}
                        </Routes>
                    </main>
                </div>
            </div>
        </Router>
    );
>>>>>>> 035fc99 (PROJ-77 Sebagai admin, saya ingin melihat dashboard statistik sehingga dapat melakukan monitoring.)
}

export default App;