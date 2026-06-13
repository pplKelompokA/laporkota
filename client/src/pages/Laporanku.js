import React, { useState, useEffect, useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import LaporanCard from '../components/LaporanCard';
import './Laporanku.css';

const Laporanku = () => {
  const { token, user } = useAuth();
  const [laporanList, setLaporanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- Filter & Sort State ---
  const [filterStatus, setFilterStatus] = useState('Semua');
  const [sortOrder, setSortOrder]       = useState('terbaru');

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

  // --- Filtered & Sorted list ---
  const filteredList = useMemo(() => {
    let result = [...laporanList];
    if (filterStatus !== 'Semua') {
      result = result.filter(l => l.status && l.status.toLowerCase() === filterStatus.toLowerCase());
    }
    result.sort((a, b) => {
      const dateA = new Date(a.created_at || 0);
      const dateB = new Date(b.created_at || 0);
      return sortOrder === 'terbaru' ? dateB - dateA : dateA - dateB;
    });
    return result;
  }, [laporanList, filterStatus, sortOrder]);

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

        {/* ===== Filter Bar ===== */}
        <div className="laporanku-filter-bar">
          <div className="laporanku-filter-group">
            <span className="laporanku-filter-label">Filter:</span>
            <div className="laporanku-filter-tabs">
              {['Semua','Menunggu','Diproses','Selesai','Ditolak','Dibatalkan'].map(s => (
                <button
                  key={s}
                  id={`laporanku-filter-${s.toLowerCase()}`}
                  className={`laporanku-filter-tab${filterStatus === s ? ' active' : ''}`}
                  onClick={() => setFilterStatus(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="laporanku-sort-group">
            <span className="laporanku-filter-label">Urutkan:</span>
            <select
              id="laporanku-sort-select"
              className="laporanku-sort-select"
              value={sortOrder}
              onChange={e => setSortOrder(e.target.value)}
            >
              <option value="terbaru">Terbaru</option>
              <option value="terlama">Terlama</option>
            </select>
          </div>

          {(filterStatus !== 'Semua' || sortOrder !== 'terbaru') && (
            <button
              id="laporanku-reset-filter"
              className="laporanku-reset-btn"
              onClick={() => { setFilterStatus('Semua'); setSortOrder('terbaru'); }}
            >
              Reset
            </button>
          )}
        </div>
        {/* ===== End Filter Bar ===== */}

        {loading ? (
          <p className="no-data">Memuat laporan...</p>
        ) : error ? (
          <p className="no-data" style={{ color: '#ef4444' }}>⚠️ Error: {error}</p>
        ) : filteredList.length > 0 ? (
          filteredList.map((laporan) => (
            <LaporanCard key={laporan.id_laporan} laporan={laporan} isPrivate={true} />
          ))
        ) : (
          <div className="no-data">
            <p>{laporanList.length === 0 ? 'Belum ada laporan yang kamu buat.' : 'Tidak ada laporan yang sesuai filter.'}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Laporanku;
