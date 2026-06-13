import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Loader, CheckCircle, XCircle, Building2 } from 'lucide-react';
import LaporanCard from '../components/LaporanCard';
import { KATEGORI_INSTANSI_LIST } from '../utils/instansiMap';
import './UserDashboard.css';

const UserDashboard = () => {
  const [laporanList, setLaporanList] = useState([]);
  const [stats, setStats] = useState({ total: 0, hari_ini: 0, menunggu: 0, diproses: 0, selesai: 0, ditolak: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan/stats');
        const json = await res.json();
        setStats(json.data || json);
      } catch (err) {
        console.error('Gagal fetch stats:', err.message);
      }
    };

    const fetchLaporan = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan');
        const json = await res.json();
        const dataList = json.data || json;
        // Ambil 3 laporan terbaru
        setLaporanList(Array.isArray(dataList) ? dataList.slice(0, 3) : []);
      } catch (err) {
        console.error('Gagal fetch laporan:', err.message);
      }
    };

    fetchStats();
    fetchLaporan();
  }, []);

  return (
    <div className="dashboard-wrapper-v2">
      <h1 className="dashboard-title-v2">Beranda</h1>
      
      <div className="stats-grid-v2">
        <div className="stat-card-v2 card-hari-ini">
          <div className="stat-icon-v2"><FileText size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.hari_ini || 0}</span>
            <span className="stat-label-v2">LAPORAN HARI INI</span>
          </div>
        </div>
        <div className="stat-card-v2 card-menunggu">
          <div className="stat-icon-v2"><Clock size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.menunggu || 0}</span>
            <span className="stat-label-v2">MENUNGGU</span>
          </div>
        </div>
        <div className="stat-card-v2 card-diproses">
          <div className="stat-icon-v2"><Loader size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.diproses || 0}</span>
            <span className="stat-label-v2">DIPROSES</span>
          </div>
        </div>
        <div className="stat-card-v2 card-selesai">
          <div className="stat-icon-v2"><CheckCircle size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.selesai || 0}</span>
            <span className="stat-label-v2">SELESAI</span>
          </div>
        </div>
        <div className="stat-card-v2 card-ditolak">
          <div className="stat-icon-v2"><XCircle size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.ditolak || 0}</span>
            <span className="stat-label-v2">DITOLAK</span>
          </div>
        </div>
      </div>

      {/* ── Section Instansi Penanggung Jawab ── */}
      <div className="instansi-section-v2">
        <h2 className="section-title-v2">
          <Building2 size={20} style={{ verticalAlign: 'middle', marginRight: '8px' }} />
          Instansi Penanggung Jawab
        </h2>
        <div className="instansi-grid-v2">
          {KATEGORI_INSTANSI_LIST.map((item) => (
            <div key={item.id} className="instansi-card-v2">
              <span className="instansi-card-icon">{item.icon}</span>
              <div className="instansi-card-body">
                <span className="instansi-card-kategori">{item.kategori}</span>
                <span className="instansi-card-nama">{item.nama}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="latest-reports-section-v2">
        <h2 className="section-title-v2">Daftar Laporan Terbaru</h2>
        
        <div className="reports-column-v2">
          {laporanList.length > 0 ? (
            laporanList.map((laporan) => (
              <LaporanCard key={laporan.id_laporan} laporan={laporan} />
            ))
          ) : (
            <p className="no-data-text">Belum ada laporan terbaru.</p>
          )}
        </div>

        {laporanList.length > 0 && (
          <div className="view-all-wrapper-v2">
            <Link to="/laporan" className="btn-view-all-v2">Lihat Semua Laporan →</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserDashboard;
