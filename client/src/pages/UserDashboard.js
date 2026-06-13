<<<<<<< HEAD
import React, { useEffect, useState } from 'react';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import LaporanCard from '../components/LaporanCard';
import LocationBanner from '../components/LocationBanner';
=======
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Loader, CheckCircle, XCircle } from 'lucide-react';
import LaporanCard from '../components/LaporanCard';
>>>>>>> df9ffc7bef48a9b4628e8f0f63e89f3ab49069d8
import './UserDashboard.css';

function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

const UserDashboard = () => {
  const [laporanList, setLaporanList] = useState([]);
<<<<<<< HEAD
  const [coords, setCoords] = useState(null);
  const [locStatus, setLocStatus] = useState('idle');
  const [error, setError] = useState('');

  useEffect(() => {
    fetch('http://localhost:5000/api/laporan')
      .then((res) => res.json())
      .then((data) => setLaporanList(data))
      .catch(() => setError('Gagal mengambil data laporan.'));
  }, []);

  const requestLocation = () => {
    if (!navigator.geolocation) {
      setLocStatus('unavailable');
      return;
    }
    setLocStatus('requesting');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          lat: pos.coords.latitude,
          lon: pos.coords.longitude,
        });
        setLocStatus('idle');
      },
      () => setLocStatus('denied')
    );
  };

  const sortedLaporan = [...laporanList].sort((a, b) => {
    const aScore = a.jumlah_dukungan || 0;
    const bScore = b.jumlah_dukungan || 0;

    if (coords) {
      const distA =
        a.latitude && a.longitude
          ? haversineDistance(
              coords.lat,
              coords.lon,
              parseFloat(a.latitude),
              parseFloat(a.longitude)
            )
          : Infinity;

      const distB =
        b.latitude && b.longitude
          ? haversineDistance(
              coords.lat,
              coords.lon,
              parseFloat(b.latitude),
              parseFloat(b.longitude)
            )
          : Infinity;

      if (aScore !== bScore) return bScore - aScore;
      return distA - distB;
    }

    return bScore - aScore;
  });

  return (
    <div className="dashboard-container">

      <div className="main-content">
        <TopBar pageTitle="Dashboard" showSearch={true} />

        {locStatus !== 'idle' && (
          <LocationBanner
            status={locStatus}
            onAllow={requestLocation}
            onDismiss={() => setLocStatus('idle')}
          />
        )}

        <div className="content">
          <h2>Daftar Laporan Terbaru</h2>

          {error && <p style={{ color: 'red' }}>{error}</p>}

          <div className="reports-list">
            {sortedLaporan.map((laporan) => {
              const distance =
                coords &&
                laporan.latitude != null &&
                laporan.longitude != null
                  ? haversineDistance(
                      coords.lat,
                      coords.lon,
                      parseFloat(laporan.latitude),
                      parseFloat(laporan.longitude)
                    )
                  : null;

              return (
                <div key={laporan.id_laporan}>
                  <LaporanCard laporan={laporan} distance={distance} />
                </div>
              );
            })}
          </div>
        </div>
=======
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
>>>>>>> df9ffc7bef48a9b4628e8f0f63e89f3ab49069d8
      </div>
    </div>
  );
};

export default UserDashboard;
