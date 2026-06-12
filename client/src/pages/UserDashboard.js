import React, { useEffect, useState } from 'react';
import TopBar from '../components/TopBar';
import Sidebar from '../components/Sidebar';
import LaporanCard from '../components/LaporanCard';
import LocationBanner from '../components/LocationBanner';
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
      </div>
    </div>
  );
};

export default UserDashboard;