<<<<<<< HEAD
import React, { useState, useEffect, } from 'react';
=======
import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
>>>>>>> df9ffc7bef48a9b4628e8f0f63e89f3ab49069d8
import LaporanCard from '../components/LaporanCard';
import { Search, Map as MapIcon, List as ListIcon } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './LaporanPage.css';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

// Hitung jarak antara dua koordinat (km) — Haversine formula
const haversineKm = (lat1, lon1, lat2, lon2) => {
  const R = 6371;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

const LaporanPage = () => {
  const navigate = useNavigate();
  const [laporanList, setLaporanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua Status');
  const [filterKategori, setFilterKategori] = useState('Semua Kategori');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'
  const [sortOrder, setSortOrder] = useState('terbaru');

  // Lokasi pengguna untuk sort terdekat
  const [userLocation, setUserLocation] = useState(null);       // { lat, lng }
  const [locationStatus, setLocationStatus] = useState('idle'); // 'idle' | 'loading' | 'granted' | 'denied'

  useEffect(() => {
    const fetchLaporan = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan');
        if (!res.ok) throw new Error('Gagal mengambil data');
        const json = await res.json();
        const dataList = json.data || json;
        setLaporanList(Array.isArray(dataList) ? dataList : []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchLaporan();
  }, []);

  const filteredLaporan = useMemo(() => {
    const result = laporanList.filter((laporan) => {
      const titleMatch = laporan.judul_laporan ? laporan.judul_laporan.toLowerCase().includes(keyword.toLowerCase()) : false;
      const descMatch = laporan.deskripsi ? laporan.deskripsi.toLowerCase().includes(keyword.toLowerCase()) : false;
      const matchKeyword = keyword === '' || titleMatch || descMatch;

      const statusVal = laporan.status_laporan || laporan.status || '';
      const matchStatus = filterStatus === 'Semua Status' || statusVal.toLowerCase() === filterStatus.toLowerCase();

      const katVal = laporan.kategori || laporan.id_kategori || '';
      const matchKategori = filterKategori === 'Semua Kategori' || katVal === filterKategori || (laporan.Kategori && laporan.Kategori.nama_kategori === filterKategori);

      return matchKeyword && matchStatus && matchKategori;
    });

    result.sort((a, b) => {
      const dateA = new Date(a.created_at || a.tanggal_laporan || 0);
      const dateB = new Date(b.created_at || b.tanggal_laporan || 0);
      const judulA = (a.judul_laporan || a.deskripsi || '').toLowerCase();
      const judulB = (b.judul_laporan || b.deskripsi || '').toLowerCase();
      if (sortOrder === 'terbaru') return dateB - dateA;
      if (sortOrder === 'terlama') return dateA - dateB;
      if (sortOrder === 'az')      return judulA.localeCompare(judulB);
      if (sortOrder === 'za')      return judulB.localeCompare(judulA);
      if (sortOrder === 'terdekat' && userLocation) {
        const hasCoordA = a.latitude && a.longitude;
        const hasCoordB = b.latitude && b.longitude;
        if (!hasCoordA && !hasCoordB) return 0;
        if (!hasCoordA) return 1;  // laporan tanpa koordinat ke bawah
        if (!hasCoordB) return -1;
        const distA = haversineKm(userLocation.lat, userLocation.lng, parseFloat(a.latitude), parseFloat(a.longitude));
        const distB = haversineKm(userLocation.lat, userLocation.lng, parseFloat(b.latitude), parseFloat(b.longitude));
        return distA - distB;
      }
      return 0;
    });

    return result;
  }, [laporanList, keyword, filterStatus, filterKategori, sortOrder, userLocation]);

  const hasActiveFilter = keyword !== '' || filterStatus !== 'Semua Status' || filterKategori !== 'Semua Kategori' || sortOrder !== 'terbaru';

  const handleResetAll = () => {
    setKeyword('');
    setFilterStatus('Semua Status');
    setFilterKategori('Semua Kategori');
    setSortOrder('terbaru');
  };

  // Request geolocation saat user pilih sort 'terdekat'
  const handleSortChange = (e) => {
    const val = e.target.value;
    setSortOrder(val);
    if (val === 'terdekat') {
      if (!navigator.geolocation) {
        setLocationStatus('denied');
        return;
      }
      setLocationStatus('loading');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setUserLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocationStatus('granted');
        },
        () => {
          setLocationStatus('denied');
          setSortOrder('terbaru'); // fallback ke terbaru kalau ditolak
        },
        { enableHighAccuracy: true, timeout: 10000 }
      );
    }
  };

  const mapCenter = [-6.200000, 106.816666]; // Default Jakarta

  return (
    <div className="laporan-container-v2">
      <div className="laporan-header-v2" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div className="title-section">
          <h1 className="page-title-main">Daftar Laporan</h1>
          <span className="report-count-text">{filteredLaporan.length} laporan ditemukan</span>
        </div>
        <div className="view-toggle" style={{ display: 'flex' }}>
          <button 
            style={{ padding: '8px 16px', background: viewMode === 'list' ? '#3b82f6' : '#f8fafc', color: viewMode === 'list' ? 'white' : '#64748b', border: '1px solid #e2e8f0', borderRadius: '8px 0 0 8px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
            onClick={() => setViewMode('list')}
          >
            <ListIcon size={16} /> List
          </button>
          <button 
            style={{ padding: '8px 16px', background: viewMode === 'map' ? '#3b82f6' : '#f8fafc', color: viewMode === 'map' ? 'white' : '#64748b', border: '1px solid #e2e8f0', borderLeft: 'none', borderRadius: '0 8px 8px 0', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '5px' }}
            onClick={() => setViewMode('map')}
          >
            <MapIcon size={16} /> Peta
          </button>
        </div>
      </div>

      <div className="filter-card-v2">
        <div className="search-bar-v2">
          <Search size={18} className="search-icon-v2" />
          <input 
            type="text" 
            placeholder="Cari berdasarkan judul atau deskripsi..." 
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        
        <div className="filter-buttons-v2" style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
          <select 
            className="filter-select"
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '20px', border: '1px solid #e2e8f0', outline: 'none', cursor: 'pointer', backgroundColor: 'white', color: '#334155', fontSize: '14px', fontWeight: '500' }}
          >
            <option value="Semua Status">Semua Status</option>
            <option value="menunggu">Menunggu</option>
            <option value="diproses">Diproses</option>
            <option value="selesai">Selesai</option>
            <option value="ditolak">Ditolak</option>
          </select>

          <select 
            className="filter-select"
            value={filterKategori} 
            onChange={(e) => setFilterKategori(e.target.value)}
            style={{ padding: '8px 12px', borderRadius: '20px', border: '1px solid #e2e8f0', outline: 'none', cursor: 'pointer', backgroundColor: 'white', color: '#334155', fontSize: '14px', fontWeight: '500' }}
          >
            <option value="Semua Kategori">Semua Kategori</option>
            <option value="KAT-01">Infrastruktur</option>
            <option value="KAT-02">Penerangan</option>
            <option value="KAT-03">Kebersihan</option>
            <option value="KAT-04">Drainase</option>
            <option value="KAT-05">Fasilitas Umum</option>
            <option value="Jalan Rusak">Jalan Rusak</option>
            <option value="Lampu Jalan">Lampu Jalan</option>
          </select>

          {/* Sort select + indikator lokasi */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <select
              id="laporan-sort-select"
              value={sortOrder}
              onChange={handleSortChange}
              style={{ padding: '8px 12px', borderRadius: '20px', border: '1px solid #e2e8f0', outline: 'none', cursor: 'pointer', backgroundColor: 'white', color: '#334155', fontSize: '14px', fontWeight: '500' }}
            >
              <option value="terbaru">⬇ Terbaru</option>
              <option value="terlama">⬆ Terlama</option>
              <option value="az">A – Z</option>
              <option value="za">Z – A</option>
              <option value="terdekat">📍 Terdekat</option>
            </select>
            {/* Indikator status lokasi */}
            {locationStatus === 'loading' && (
              <span style={{ fontSize: '12px', color: '#64748b', whiteSpace: 'nowrap' }}>📡 Mendapatkan lokasi...</span>
            )}
            {locationStatus === 'granted' && sortOrder === 'terdekat' && (
              <span style={{ fontSize: '12px', color: '#16a34a', whiteSpace: 'nowrap' }}>✅ Lokasi aktif</span>
            )}
            {locationStatus === 'denied' && (
              <span style={{ fontSize: '12px', color: '#dc2626', whiteSpace: 'nowrap' }}>⚠️ Izin lokasi ditolak</span>
            )}
          </div>

          {/* Tombol Reset semua filter */}
          {hasActiveFilter && (
            <button
              id="laporan-reset-all"
              onClick={handleResetAll}
              style={{
                padding: '8px 16px',
                borderRadius: '20px',
                border: '1px solid #fecaca',
                background: '#fff1f1',
                color: '#dc2626',
                fontSize: '13px',
                fontWeight: '600',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                fontFamily: 'inherit',
                transition: 'all 0.18s',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = '#fee2e2'; e.currentTarget.style.borderColor = '#ef4444'; }}
              onMouseLeave={e => { e.currentTarget.style.background = '#fff1f1'; e.currentTarget.style.borderColor = '#fecaca'; }}
            >
              ✕ Reset Filter
            </button>
          )}
        </div>
      </div>

<<<<<<< HEAD
          {/* Laporan List */}
          <div className="laporan-list">
            {sortedLaporan.length > 0 ? (
              sortedLaporan.map((laporan) => {
                const distance = (coords && laporan.latitude != null && laporan.longitude != null)
                  ? haversineDistance(coords.lat, coords.lon, parseFloat(laporan.latitude), parseFloat(laporan.longitude))
                  : null;
                return (
                  
                 <div key={laporan.id_laporan}>
  <LaporanCard
    laporan={laporan}
    distance={distance}
  />
</div>
                );
              })
            ) : (
              <div className="empty-state">
                <p>Tidak ada laporan yang sesuai dengan pencarian.</p>
              </div>
            )}
          </div>
        </>
=======
      {viewMode === 'list' ? (
        <div className="laporan-list-v2">
          {loading ? (
            <p>Memuat laporan...</p>
          ) : error ? (
            <p>Error: {error}</p>
          ) : filteredLaporan.length > 0 ? (
            filteredLaporan.map((laporan) => {
              const distanceKm = sortOrder === 'terdekat' && userLocation && laporan.latitude && laporan.longitude
                ? haversineKm(userLocation.lat, userLocation.lng, parseFloat(laporan.latitude), parseFloat(laporan.longitude))
                : null;
              return (
                <LaporanCard
                  key={laporan.id_laporan}
                  laporan={laporan}
                  distanceKm={distanceKm}
                />
              );
            })
          ) : (
            <p className="no-data">Tidak ada laporan ditemukan.</p>
          )}
        </div>
      ) : (
        <div className="laporan-map-v2" style={{ height: '600px', width: '100%', borderRadius: '12px', overflow: 'hidden', marginTop: '20px', border: '1px solid #e2e8f0' }}>
          <MapContainer center={mapCenter} zoom={11} style={{ height: '100%', width: '100%' }}>
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; OpenStreetMap contributors'
            />
            {filteredLaporan.map(laporan => (
              laporan.latitude && laporan.longitude && (
                <Marker 
                  key={laporan.id_laporan} 
                  position={[parseFloat(laporan.latitude), parseFloat(laporan.longitude)]}
                >
                  <Popup>
                    <div style={{ padding: '5px' }}>
                      <h4 style={{ margin: '0 0 5px 0', fontSize: '14px' }}>{laporan.judul_laporan || laporan.deskripsi?.substring(0,20)}</h4>
                      <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#64748b' }}>Status: {laporan.status_laporan || laporan.status}</p>
                      <button 
                        onClick={() => navigate(`/laporan/${laporan.id_laporan}`)}
                        style={{ background: '#3b82f6', color: 'white', border: 'none', padding: '5px 10px', borderRadius: '4px', cursor: 'pointer', width: '100%' }}
                      >
                        Lihat Detail
                      </button>
                    </div>
                  </Popup>
                </Marker>
              )
            ))}
          </MapContainer>
        </div>
>>>>>>> df9ffc7bef48a9b4628e8f0f63e89f3ab49069d8
      )}
    </div>
  );
};

export default LaporanPage;
