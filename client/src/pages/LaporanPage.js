import React, { useState, useEffect } from 'react';
import LaporanCard from '../components/LaporanCard';
import FilterDropdown from '../components/FilterDropdown';
import LocationBanner from '../components/LocationBanner';
import useUserLocation from '../hooks/useUserLocation';
import { haversineDistance } from '../utils/geo';
import { Search, SlidersHorizontal, Calendar, Clock, Navigation } from 'lucide-react';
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
    const fetchLaporan = async () => {
      try {
        const res = await fetch('/api/laporan');
        if (!res.ok) throw new Error('Gagal mengambil data');
        const data = await res.json();
        setLaporanList(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchLaporan();
  }, []);

  const kategoriOptions = ['semua', ...new Set(laporanList.map((l) => l.nama_kategori))];

  const handleReset = () => {
    setKeyword('');
    setFilterStatus('semua');
    setFilterKategori('semua');
    setFilterTanggal('semua');
    setCustomDate('');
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
          <div className="sort-bar">
            <span className="sort-label">Urutkan:</span>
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

          {/* Laporan List */}
          <div className="laporan-list">
            {sortedLaporan.length > 0 ? (
              sortedLaporan.map((laporan) => {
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
              })
            ) : (
              <div className="empty-state">
                <p>Tidak ada laporan yang sesuai dengan pencarian.</p>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
};

export default LaporanPage;
