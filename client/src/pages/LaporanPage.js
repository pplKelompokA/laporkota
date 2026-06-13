import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import LaporanCard from '../components/LaporanCard';
import { Search, Map as MapIcon, List as ListIcon, SlidersHorizontal, ArrowUpDown, MapPin, CheckCircle2, AlertTriangle, Loader2, X } from 'lucide-react';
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

// ── Custom Dropdown Component ─────────────────────────────────
const CustomSelect = ({ value, onChange, options }) => {
  const [open, setOpen] = useState(false);
  const ref = React.useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const selected = options.find(o => o.value === value);

  return (
    <div className="cselect-wrap" ref={ref}>
      <button
        type="button"
        className={`cselect-trigger ${open ? 'open' : ''}`}
        onClick={() => setOpen(p => !p)}
      >
        <span className="cselect-value">{selected ? selected.label : ''}</span>
        <svg className={`cselect-chevron ${open ? 'open' : ''}`} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>
      {open && (
        <div className="cselect-panel">
          {options.map(opt => (
            <button
              key={opt.value}
              type="button"
              className={`cselect-option ${opt.value === value ? 'selected' : ''}`}
              onClick={() => { onChange(opt.value); setOpen(false); }}
            >
              {opt.label}
              {opt.value === value && (
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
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
        const res = await fetch('/api/laporan', {
          headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
        });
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
    const refreshTimer = window.setInterval(fetchLaporan, 30000);
    return () => window.clearInterval(refreshTimer);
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
               <div className="filter-row-v2">
          {/* Status */}
          <div className="filter-group-v2">
            <label className="filter-label-v2">
              <SlidersHorizontal size={12} /> Status
            </label>
            <CustomSelect
              value={filterStatus}
              onChange={setFilterStatus}
              options={[
                { value: 'Semua Status', label: 'Semua Status' },
                { value: 'menunggu',     label: 'Menunggu' },
                { value: 'diproses',     label: 'Diproses' },
                { value: 'selesai',      label: 'Selesai' },
                { value: 'ditolak',      label: 'Ditolak' },
              ]}
            />
          </div>

          {/* Kategori */}
          <div className="filter-group-v2">
            <label className="filter-label-v2">
              <SlidersHorizontal size={12} /> Kategori
            </label>
            <CustomSelect
              value={filterKategori}
              onChange={setFilterKategori}
              options={[
                { value: 'Semua Kategori', label: 'Semua Kategori' },
                { value: 'Bencana',        label: 'Bencana' },
                { value: 'Drainase',       label: 'Drainase' },
                { value: 'Fasilitas Umum', label: 'Fasilitas Umum' },
                { value: 'Infrastruktur',  label: 'Infrastruktur' },
                { value: 'Keamanan',       label: 'Keamanan' },
                { value: 'Kebersihan',     label: 'Kebersihan' },
                { value: 'Penerangan',     label: 'Penerangan' },
              ]}
            />
          </div>

          {/* Urutkan */}
          <div className="filter-group-v2">
            <label className="filter-label-v2">
              <ArrowUpDown size={12} /> Urutkan
            </label>
            <div className="filter-sort-wrap">
              <CustomSelect
                value={sortOrder}
                onChange={handleSortChange}
                options={[
                  { value: 'terbaru',  label: 'Terbaru' },
                  { value: 'terlama',  label: 'Terlama' },
                  { value: 'az',       label: 'A – Z' },
                  { value: 'za',       label: 'Z – A' },
                  { value: 'terdekat', label: 'Terdekat' },
                ]}
              />
              {locationStatus === 'loading' && (
                <span className="loc-status loc-loading">
                  <Loader2 size={12} className="loc-spin" /> Mendapatkan lokasi...
                </span>
              )}
              {locationStatus === 'granted' && sortOrder === 'terdekat' && (
                <span className="loc-status loc-granted">
                  <CheckCircle2 size={12} /> Lokasi aktif
                </span>
              )}
              {locationStatus === 'denied' && (
                <span className="loc-status loc-denied">
                  <AlertTriangle size={12} /> Izin lokasi ditolak
                </span>
              )}
            </div>
          </div>

          {hasActiveFilter && (
            <button
              id="laporan-reset-all"
              className="filter-reset-v2"
              onClick={handleResetAll}
            >
              <X size={13} /> Reset
            </button>
          )}
        </div>
      </div>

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
      )}
    </div>
  );
};

export default LaporanPage;
