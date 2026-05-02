import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Loader, CheckCircle, XCircle } from 'lucide-react';
import LaporanCard from '../components/LaporanCard';
import './UserDashboard.css';

const UserDashboard = () => {
  const [laporanList, setLaporanList] = useState([]);
  const [stats, setStats] = useState({ hari_ini: 0, menunggu: 0, diproses: 0, selesai: 0, ditolak: 0, total: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan/stats');
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error('Gagal fetch stats:', err.message);
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    const fetchLaporan = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan');
        const data = await res.json();
        // Ambil 3 laporan terbaru saja
        setLaporanList(data.slice(0, 3));
      } catch (err) {
        console.error('Gagal fetch laporan:', err.message);
      }
    };
    fetchLaporan();
  }, []);


  return (
    <div className="dashboard-container">
      {/* Stat Cards */}
      <div className="stat-cards">
        <div className="stat-card stat-today">
          <div className="stat-icon-wrap"><FileText size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.hari_ini}</span>
            <span className="stat-label">Laporan Hari Ini</span>
          </div>
        </div>
        <div className="stat-card stat-menunggu">
          <div className="stat-icon-wrap"><Clock size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.menunggu}</span>
            <span className="stat-label">Menunggu</span>
          </div>
        </div>
        <div className="stat-card stat-diproses">
          <div className="stat-icon-wrap"><Loader size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.diproses}</span>
            <span className="stat-label">Diproses</span>
          </div>
        </div>
        <div className="stat-card stat-selesai">
          <div className="stat-icon-wrap"><CheckCircle size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.selesai}</span>
            <span className="stat-label">Selesai</span>
          </div>
        </div>
        <div className="stat-card stat-ditolak">
          <div className="stat-icon-wrap"><XCircle size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.ditolak}</span>
            <span className="stat-label">Ditolak</span>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Daftar Laporan Terbaru</h2>
        </div>

        <div className="reports-list">
          {laporanList.map((laporan) => (
            <LaporanCard key={laporan.id_laporan} laporan={laporan} />
          ))}
        </div>

        <div className="view-more-wrapper">
          <Link to="/laporan" className="view-more-btn">Lihat Semua Laporan →</Link>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
