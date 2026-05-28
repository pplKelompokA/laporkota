import React, { useState, useEffect, } from 'react';
import { Link } from 'react-router-dom';
import LaporanCard from '../components/LaporanCard';
import FilterDropdown from '../components/FilterDropdown';
import LocationBanner from '../components/LocationBanner';
import useUserLocation from '../hooks/useUserLocation';
import { haversineDistance } from '../utils/geo';
import { Search, SlidersHorizontal, Calendar, Clock, Navigation, XCircle, Map, List } from 'lucide-react';
import LaporanMap from './LaporanMap';
import './LaporanPage.css';

const STATUS_OPTIONS = [
  { value: 'semua', label: 'Semua Status' },
  { value: 'menunggu', label: 'Menunggu' },
  { value: 'diproses', label: 'Diproses' },
  { value: 'selesai', label: 'Selesai' },
  { value: 'ditolak', label: 'Ditolak' },
];

const TANGGAL_OPTIONS = [
  { value: 'semua', label: 'Semua Tanggal' },
  { value: 'recent', label: 'Hari Ini' },
  { value: 'last7', label: '7 Hari Terakhir' },
  { value: 'custom', label: 'Pilih Tanggal' },
];

const LaporanPage = () => {
  const [laporanList, setLaporanList]     = useState([]);
  const [loading, setLoading]             = useState(true);
  const [error, setError]                 = useState(null);

  // Pagination state
  const [currentPage, setCurrentPage]     = useState(1);
  const itemsPerPage = 10;
  
  const [viewMode, setViewMode]           = useState('list'); // 'list' | 'map'
  
  const [keyword, setKeyword]             = useState('');
  const [filterStatus, setFilterStatus]   = useState('semua');
  const [filterKategori, setFilterKategori] = useState('semua');
  const [filterTanggal, setFilterTanggal] = useState('semua');
  const [customDate, setCustomDate]       = useState('');

  // Sort state
  const [sortBy, setSortBy]               = useState('tanggal'); // 'tanggal' | 'jarak'
  const [showBanner, setShowBanner]       = useState(false);

  // Location hook
  const { status: locationStatus, coords, requestLocation } = useUserLocation();

  // Auto-hide banner setelah lokasi granted
  useEffect(() => {
    if (locationStatus === 'granted') setShowBanner(false);
  }, [locationStatus]);

useEffect(() => {
    let isMounted = true; // Mencegah memory leak saat pindah halaman

    const fetchLaporan = async (isInitial = true) => {
      try {
        // Hanya tampilkan tulisan "Memuat..." saat pertama kali buka halaman
        if (isInitial) setLoading(true); 
        
        // Pastikan URL-nya mengarah ke port backend (5000)
        const res = await fetch('http://localhost:5000/api/laporan');
        if (!res.ok) throw new Error('Gagal mengambil data');
        
        const data = await res.json();
        if (isMounted) setLaporanList(data);
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    // 1. Eksekusi pertama kali secara normal
    fetchLaporan(true);

    // 2. Buat interval untuk mengecek data baru setiap 5 detik (Realtime)
    const intervalId = setInterval(() => {
      fetchLaporan(false); // isInitial = false agar layar tidak kedap-kedip loading
    }, 5000);

    // 3. Matikan interval jika user pindah ke halaman lain
    return () => {
      isMounted = false;
      clearInterval(intervalId);
    };
  }, []);

  const kategoriOptions = ['semua', ...new Set(laporanList.map((l) => l.nama_kategori))];

  const handleReset = () => {
    setKeyword('');
    setFilterStatus('semua');
    setFilterKategori('semua');
    setFilterTanggal('semua');
    setCustomDate('');

    setSortBy('tanggal');
    setShowBanner(false);
  };

  // Handle klik tombol sort jarak
  const handleSortJarak = () => {
    setSortBy('jarak');
    if (locationStatus !== 'granted') {
      setShowBanner(true);
    }
  };

  // Handle klik tombol sort tanggal
  const handleSortTanggal = () => {
    setSortBy('tanggal');
    setShowBanner(false);
  };

  const isFiltered =
    keyword !== '' ||
    filterStatus !== 'semua' ||
    filterKategori !== 'semua' ||
    filterTanggal !== 'semua';

  // ── Filter ────────────────────────────────────────────
  const filteredLaporan = laporanList.filter((laporan) => {
    const matchKeyword =
      keyword === '' ||
      laporan.judul_laporan.toLowerCase().includes(keyword.toLowerCase()) ||
      laporan.lokasi_alamat.toLowerCase().includes(keyword.toLowerCase());

    const matchStatus =
      filterStatus === 'semua' || laporan.status_laporan === filterStatus;

    const matchKategori =
      filterKategori === 'semua' || laporan.nama_kategori === filterKategori;

    const tgl = new Date(laporan.tanggal_laporan);
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const last7Days = new Date(startOfToday);
    last7Days.setDate(last7Days.getDate() - 6);

    let matchTanggal = true;
    if (filterTanggal === 'recent') {
      matchTanggal = tgl >= startOfToday;
    } else if (filterTanggal === 'last7') {
      matchTanggal = tgl >= last7Days;
    } else if (filterTanggal === 'custom' && customDate) {
      const picked = new Date(customDate);
      matchTanggal =
        tgl.getFullYear() === picked.getFullYear() &&
        tgl.getMonth() === picked.getMonth() &&
        tgl.getDate() === picked.getDate();
    }

    return matchKeyword && matchStatus && matchKategori && matchTanggal;
  });

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [keyword, filterStatus, filterKategori, filterTanggal, customDate, sortBy, viewMode]);

  // ── Sort ──────────────────────────────────────────────
  const sortedLaporan = [...filteredLaporan].sort((a, b) => {
    if (sortBy === 'jarak' && coords) {
      const distA = (a.latitude != null && a.longitude != null)
        ? haversineDistance(coords.lat, coords.lon, parseFloat(a.latitude), parseFloat(a.longitude))
        : Infinity;
      const distB = (b.latitude != null && b.longitude != null)
        ? haversineDistance(coords.lat, coords.lon, parseFloat(b.latitude), parseFloat(b.longitude))
        : Infinity;
      return distA - distB;
    }
    // Default: sort by tanggal DESC
    return new Date(b.tanggal_laporan) - new Date(a.tanggal_laporan);
  });

  const paginatedLaporan = sortedLaporan.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.ceil(sortedLaporan.length / itemsPerPage);

  return (
    <div className="laporan-page">
      <div className="laporan-page-header">
        <h1 className="page-title">Daftar Laporan</h1>
        <span className="laporan-count">{sortedLaporan.length} laporan ditemukan</span>
      </div>

      {loading && <div className="empty-state"><p>Memuat data laporan...</p></div>}
      {error   && <div className="empty-state"><p>⚠️ {error}</p></div>}

      {!loading && !error && (
        <>
          {/* Filter Bar */}
          <div className="filter-bar">
            <div className="filter-search">
              <Search size={16} className="filter-search-icon" />
              <input
                type="text"
                placeholder="Cari berdasarkan judul atau lokasi..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="filter-input"
              />
            </div>

            <div className="filter-dropdowns">
              <FilterDropdown
                value={filterStatus}
                onChange={setFilterStatus}
                options={STATUS_OPTIONS}
                icon={SlidersHorizontal}
              />

              <FilterDropdown
                value={filterKategori}
                onChange={setFilterKategori}
                options={kategoriOptions.map((k) => ({ value: k, label: k === 'semua' ? 'Semua Kategori' : k }))}
              />

              <FilterDropdown
                value={filterTanggal}
                onChange={(val) => { setFilterTanggal(val); setCustomDate(''); }}
                options={TANGGAL_OPTIONS}
                icon={Calendar}
              />

              {filterTanggal === 'custom' && (
                <div className="filter-group">
                  <input
                    type="date"
                    value={customDate}
                    onChange={(e) => setCustomDate(e.target.value)}
                    className="filter-date-input"
                  />
                </div>
              )}

              {isFiltered && (
                <button className="reset-btn" onClick={handleReset}>
                  ✕ Reset Filter
                </button>
              )}
            </div>
          </div>

          {/* Sort Bar */}
          <div className="sort-bar" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <span className="sort-label">Urutkan:</span>
              <button
                className={`sort-btn${sortBy === 'tanggal' ? ' active' : ''}`}
                onClick={handleSortTanggal}
              >
                <Clock size={13} />
                Terbaru
              </button>
              <button
                className={`sort-btn${sortBy === 'jarak' ? ' active' : ''}`}
                onClick={handleSortJarak}
              >
                <Navigation size={13} />
                Terdekat
              </button>

              {/* Tanda untuk membatalkan pelacakan jarak */}
              {sortBy === 'jarak' && (
                <button 
                  onClick={() => {
                    handleSortTanggal(); // Kembalikan ke sort terbaru
                    if (isFiltered) handleReset(); // Sekalian reset filter jika ada
                  }}
                  style={{ 
                    background: '#ffebee', color: '#e74c3c', border: '1px solid #ffcdd2', 
                    borderRadius: '20px', padding: '6px 12px', fontSize: '12px', 
                    cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px', 
                    fontWeight: '600', marginLeft: 'auto' 
                  }}
                >
                  <XCircle size={14} /> Matikan Lokasi & Filter
                </button>
              )}
            </div>

            {/* View Mode Toggle */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', background: '#f8fafc', padding: '4px', borderRadius: '8px' }}>
              <button
                className={`sort-btn${viewMode === 'list' ? ' active' : ''}`}
                onClick={() => setViewMode('list')}
                style={{ padding: '6px 12px', border: 'none', background: viewMode === 'list' ? 'white' : 'transparent', boxShadow: viewMode === 'list' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', borderRadius: '6px', color: viewMode === 'list' ? '#333' : '#64748b' }}
              >
                <List size={16} /> List
              </button>
              <button
                className={`sort-btn${viewMode === 'map' ? ' active' : ''}`}
                onClick={() => setViewMode('map')}
                style={{ padding: '6px 12px', border: 'none', background: viewMode === 'map' ? 'white' : 'transparent', boxShadow: viewMode === 'map' ? '0 1px 3px rgba(0,0,0,0.1)' : 'none', borderRadius: '6px', color: viewMode === 'map' ? '#333' : '#64748b' }}
              >
                <Map size={16} /> Peta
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

          {/* Reports Content */}
          {viewMode === 'map' ? (
            <div style={{ marginTop: '20px', marginBottom: '40px' }}>
              {/* Tampilkan semua laporan terfilter di peta, bukan hanya paginated */}
              <LaporanMap data={sortedLaporan} />
            </div>
          ) : (
            <div className="reports-grid">
              {paginatedLaporan.length > 0 ? (
                paginatedLaporan.map((laporan) => {
                  const distance = (coords && laporan.latitude != null && laporan.longitude != null)
                    ? haversineDistance(coords.lat, coords.lon, parseFloat(laporan.latitude), parseFloat(laporan.longitude))
                    : null;
                  return (
                    <Link 
                      to={`/laporan/${laporan.id_laporan}`} 
                      key={laporan.id_laporan} 
                      style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
                    >
                      <LaporanCard 
                        laporan={laporan} 
                        distance={sortBy === 'jarak' ? distance : null}
                      />
                    </Link>
                  );
                })
              ) : (
                <div className="empty-state">
                  <p>Tidak ada laporan yang sesuai dengan kriteria filter.</p>
                  <button className="reset-btn" onClick={handleReset}>Reset Semua Filter</button>
                </div>
              )}
            </div>
          )}

          {/* Pagination Controls */}
          {viewMode === 'list' && totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '24px', paddingBottom: '24px' }}>
              <button 
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', 
                  background: currentPage === 1 ? '#f8fafc' : 'white',
                  color: currentPage === 1 ? '#94a3b8' : '#333',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  fontWeight: '600'
                }}
              >
                Sebelumnya
              </button>
              <span style={{ fontSize: '14px', color: '#64748b', fontWeight: '500' }}>
                Halaman {currentPage} dari {totalPages}
              </span>
              <button 
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', 
                  background: currentPage === totalPages ? '#f8fafc' : 'white',
                  color: currentPage === totalPages ? '#94a3b8' : '#333',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  fontWeight: '600'
                }}
              >
                Selanjutnya
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default LaporanPage;
