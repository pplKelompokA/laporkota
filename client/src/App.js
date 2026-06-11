import React, { useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import Sidebar from "./components/Sidebar";
import Dashboard from "./pages/Dashboard";
import Statistik from "./pages/Statistik";
import ManajemenLaporan from "./pages/ManajemenLaporan";
import ManajemenPetugas from "./pages/ManajemenPetugas";
import FormLaporan from "./pages/FormLaporan";
import "./App.css";
import ManajemenKategori from "./pages/ManajemenKategori";

function App() {
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const toggleSidebar = () => {
        setSidebarOpen(!sidebarOpen);
    };

    return (
        <Router>
            <ToastContainer
                position="top-right"
                autoClose={3000}
                hideProgressBar={false}
                newestOnTop={true}
                closeOnClick
                rtl={false}
                pauseOnFocusLoss
                draggable
                pauseOnHover
                theme="light"
            />
            <div className="app-container">
                <Sidebar isOpen={sidebarOpen} toggleSidebar={toggleSidebar} />
                <div className="app-main">
                    <header className="app-header">
                        <button className="menu-btn" onClick={toggleSidebar}>
                            ☰
                        </button>
                        <h2 className="app-header-title">LaporKota - Sistem Pelaporan Kota</h2>
                        <div className="header-actions">
                            <div className="admin-avatar" title="Admin Account">
                                AD
                            </div>
                        </div>
                    </header>
                    <main className="app-content">
                        <Routes>
                            <Route path="/" element={<Dashboard />} />
                            <Route path="/dashboard" element={<Dashboard />} />
                            <Route path="/admin-dashboard" element={<Statistik />} />
                            <Route path="/manajemen-laporan" element={<ManajemenLaporan />} />
                            <Route path="/manajemen-petugas" element={<ManajemenPetugas />} />
                            <Route path="/kategori" element={<ManajemenKategori />} />
                            <Route path="/laporan/buat" element={<FormLaporan />} />
                            <Route path="/admin/dashboard" element={<Statistik />} />
                            <Route path="/admin/manajemen" element={<ManajemenLaporan />} />
                            <Route path="/admin/kategori" element={<ManajemenKategori />} /> 
                        </Routes>
                    </main>
                </div>
            </div>
        </Router>
    );
}

export default App;
