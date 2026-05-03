import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Loader, CheckCircle, XCircle, Navigation } from 'lucide-react';
import LaporanCard from '../components/LaporanCard';
import LocationBanner from '../components/LocationBanner';
import useUserLocation from '../hooks/useUserLocation';
import { haversineDistance } from '../utils/geo';
import './UserDashboard.css';

const UserDashboard = () => {
  const [laporanList, setLaporanList] = useState([]);
  const [stats, setStats] = useState({ hari_ini: 0, menunggu: 0, diproses: 0, selesai: 0, ditolak: 0, total: 0 });

  // Sort & location state
  const [sortBy, setSortBy]         = useState('tanggal'); // 'tanggal' | 'jarak'
  const [showBanner, setShowBanner] = useState(false);
  const { status: locationStatus, coords, requestLocation } = useUserLocation();

  // Auto-hide banner setelah lokasi granted
  useEffect(() => {
    if (locationStatus === 'granted') setShowBanner(false);
  }, [locationStatus]);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res  = await fetch('/api/laporan/stats');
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
        const res  = await fetch('/api/laporan');
        const data = await res.json();
        // Ambil semua, nanti di-sort & slice di render
        setLaporanList(data);
      } catch (err) {
        console.error('Gagal fetch laporan:', err.message);
      }
    };
    fetchLaporan();
  }, []);

  // Handle tombol sort
  const handleSortJarak = () => {
    setSortBy('jarak');
    if (locationStatus !== 'granted') setShowBanner(true);
  };

  const handleSortTanggal = () => {
    setSortBy('tanggal');
    setShowBanner(false);
  };

  // Sort laporan
  const sortedLaporan = [...laporanList].sort((a, b) => {
    if (sortBy === 'jarak' && coords) {
      const distA = (a.latitude != null && a.longitude != null)
        ? haversineDistance(coords.lat, coords.lon, parseFloat(a.latitude), parseFloat(a.longitude))
        : Infinity;
      const distB = (b.latitude != null && b.longitude != null)
        ? haversineDistance(coords.lat, coords.lon, parseFloat(b.latitude), parseFloat(b.longitude))
        : Infinity;
      return distA - distB;
    }
    return new Date(b.tanggal_laporan) - new Date(a.tanggal_laporan);
  }).slice(0, 3); // tampilkan 3 teratas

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
          <h2 className="section-title">
            {sortBy === 'jarak' && locationStatus === 'granted'
              ? '3 Laporan Terdekat'
              : 'Daftar Laporan Terbaru'}
          </h2>

          {/* Sort Toggle */}
          <div className="dashboard-sort-bar">
            <button
              className={`sort-btn${sortBy === 'tanggal' ? ' active' : ''}`}
              onClick={handleSortTanggal}
              data-testid="sort-btn-tanggal"
              aria-pressed={sortBy === 'tanggal'}
            >
              <Clock size={13} />
              Terbaru
            </button>
            <button
              className={`sort-btn${sortBy === 'jarak' ? ' active' : ''}`}
              onClick={handleSortJarak}
              data-testid="sort-btn-jarak"
              aria-pressed={sortBy === 'jarak'}
            >
              <Navigation size={13} />
              Terdekat
              {sortBy === 'jarak' && locationStatus === 'granted' && (
                <span style={{ fontSize: '10px', opacity: 0.8 }}>✓</span>
              )}
            </button>
          </div>
        </div>

        {/* Location Banner */}
        {showBanner && (locationStatus === 'idle' || locationStatus === 'requesting' || locationStatus === 'denied' || locationStatus === 'unavailable') && (
          <LocationBanner
            status={locationStatus}
            onAllow={requestLocation}
            onDismiss={() => {
              setShowBanner(false);
              setSortBy('tanggal');
            }}
          />
        )}

        <div className="reports-list">
          {sortedLaporan.map((laporan) => {
            const distance = (coords && laporan.latitude != null && laporan.longitude != null)
              ? haversineDistance(coords.lat, coords.lon, parseFloat(laporan.latitude), parseFloat(laporan.longitude))
              : null;
            return (
              <LaporanCard
                key={laporan.id_laporan}
                laporan={laporan}
                distance={distance}
              />
            );
          })}
        </div>

        <div className="view-more-wrapper">
          <Link to="/laporan" className="view-more-btn">Lihat Semua Laporan →</Link>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
