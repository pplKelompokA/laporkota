import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, CheckCircle, Clock, FileText, Loader, XCircle } from 'lucide-react';
import LaporanCard from '../components/LaporanCard';
import './UserDashboard.css';

const UserDashboard = () => {
  const [laporanList, setLaporanList] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [stats, setStats] = useState({ total: 0, hari_ini: 0, menunggu: 0, diproses: 0, selesai: 0, ditolak: 0 });
  const [error, setError] = useState('');

  const fetchDashboard = useCallback(async () => {
    const headers = { Authorization: `Bearer ${localStorage.getItem('token')}` };
    try {
      const [statsResponse, reportsResponse, bookmarksResponse] = await Promise.all([
        fetch('/api/laporan/stats'),
        fetch('/api/laporan', { headers }),
        fetch('/api/laporan/bookmarks', { headers }),
      ]);
      if (!statsResponse.ok || !reportsResponse.ok) throw new Error('Gagal mengambil aktivitas terbaru.');

      const statsJson = await statsResponse.json();
      const reportsJson = await reportsResponse.json();
      const bookmarksJson = bookmarksResponse.ok ? await bookmarksResponse.json() : { data: [] };
      const reports = reportsJson.data || reportsJson;

      setStats(statsJson.data || statsJson);
      setLaporanList(Array.isArray(reports) ? reports.slice(0, 5) : []);
      setBookmarks(Array.isArray(bookmarksJson.data) ? bookmarksJson.data : []);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
    const refreshTimer = window.setInterval(fetchDashboard, 30000);
    return () => window.clearInterval(refreshTimer);
  }, [fetchDashboard]);

  const statCards = [
    ['hari_ini', 'LAPORAN HARI INI', FileText, 'card-hari-ini'],
    ['menunggu', 'MENUNGGU', Clock, 'card-menunggu'],
    ['diproses', 'DIPROSES', Loader, 'card-diproses'],
    ['selesai', 'SELESAI', CheckCircle, 'card-selesai'],
    ['ditolak', 'DITOLAK', XCircle, 'card-ditolak'],
  ];

  return (
    <div className="dashboard-wrapper-v2">
      <h1 className="dashboard-title-v2">Beranda</h1>
      <div className="stats-grid-v2">
        {statCards.map(([key, label, Icon, className]) => (
          <div className={`stat-card-v2 ${className}`} key={key}>
            <div className="stat-icon-v2"><Icon size={24} /></div>
            <div className="stat-content-v2">
              <span className="stat-value-v2">{stats[key] || 0}</span>
              <span className="stat-label-v2">{label}</span>
            </div>
          </div>
        ))}
      </div>

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      <section className="latest-reports-section-v2">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <h2 className="section-title-v2">Aktivitas Laporan Terbaru</h2>
          <small style={{ color: '#64748b' }}>Diperbarui otomatis setiap 30 detik</small>
        </div>
        <div className="reports-column-v2">
          {laporanList.length ? laporanList.map((laporan) => (
            <LaporanCard key={laporan.id_laporan} laporan={laporan} />
          )) : <p className="no-data-text">Belum ada laporan terbaru.</p>}
        </div>
        <div className="view-all-wrapper-v2"><Link to="/laporan" className="btn-view-all-v2">Lihat Semua Laporan</Link></div>
      </section>

      <section className="latest-reports-section-v2" style={{ marginTop: 24 }}>
        <h2 className="section-title-v2" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Bookmark size={20} /> Laporan Tersimpan</h2>
        <div className="reports-column-v2">
          {bookmarks.length ? bookmarks.map((laporan) => (
            <LaporanCard key={laporan.id_laporan} laporan={laporan} />
          )) : <p className="no-data-text">Belum ada laporan yang disimpan.</p>}
        </div>
      </section>
    </div>
  );
};

export default UserDashboard;
