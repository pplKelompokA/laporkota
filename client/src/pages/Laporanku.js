import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import LaporanCard from '../components/LaporanCard';
import './Laporanku.css';

const Laporanku = () => {
  const { token, user } = useAuth();
  const [laporanList, setLaporanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchLaporanku = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan/laporanku', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (!res.ok) {
          const data = await res.json();
          throw new Error(data.message || 'Gagal mengambil data laporanku');
        }
        const responseData = await res.json();
        setLaporanList(responseData.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchLaporanku();
    } else {
      setLoading(false);
      setError('Silakan login terlebih dahulu untuk mengakses menu ini.');
    }
  }, [token]);

  const countByStatus = (statusName) => {
    return laporanList.filter(l => l.status && l.status.toLowerCase() === statusName.toLowerCase()).length;
  };

  return (
    <div className="laporanku-container">
      <div className="laporanku-greeting-card">
        <h1>Riwayat Laporan Anda</h1>
        <p>
          Halo <strong>{user?.nama || 'Warga'}</strong>, selamat datang di portal pelayanan masyarakat LaporKota. 
          Di sini Anda dapat memantau seluruh riwayat pengaduan dan aspirasi yang telah Anda sampaikan 
          secara transparan, real-time, dan mudah dipahami.
        </p>
      </div>

      <div className="laporanku-metrics-grid">
        <div className="metric-badge-card metric-menunggu">
          <span className="metric-count">{countByStatus('menunggu')}</span>
          <span className="metric-title">MENUNGGU</span>
        </div>
        <div className="metric-badge-card metric-diproses">
          <span className="metric-count">{countByStatus('diproses')}</span>
          <span className="metric-title">DIPROSES</span>
        </div>
        <div className="metric-badge-card metric-selesai">
          <span className="metric-count">{countByStatus('selesai')}</span>
          <span className="metric-title">SELESAI</span>
        </div>
        <div className="metric-badge-card metric-ditolak">
          <span className="metric-count">{countByStatus('ditolak')}</span>
          <span className="metric-title">DITOLAK</span>
        </div>
        <div className="metric-badge-card metric-dibatalkan">
          <span className="metric-count">{countByStatus('dibatalkan')}</span>
          <span className="metric-title">BATAL</span>
        </div>
      </div>

      <div className="laporan-list-v2">
        {loading ? (
          <p className="no-data">Memuat laporan...</p>
        ) : error ? (
          <p className="no-data" style={{ color: '#ef4444' }}>⚠️ Error: {error}</p>
        ) : laporanList.length > 0 ? (
          laporanList.map((laporan) => (
            <LaporanCard key={laporan.id_laporan} laporan={laporan} isPrivate={true} />
          ))
        ) : (
          <div className="no-data">
            <p>Belum ada laporan yang kamu buat.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Laporanku;
