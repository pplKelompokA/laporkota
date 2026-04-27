import React, { useState, useEffect } from 'react';
import LaporanCard from '../components/LaporanCard';
import { Search, SlidersHorizontal, Calendar } from 'lucide-react';
import './LaporanPage.css';

const STATUS_OPTIONS = ['semua', 'menunggu', 'diproses', 'selesai', 'ditolak'];

const LaporanPage = () => {
  const [laporanList, setLaporanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('semua');
  const [filterKategori, setFilterKategori] = useState('semua');
  const [filterTanggal, setFilterTanggal] = useState('semua');
  const [customDate, setCustomDate] = useState('');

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

  const isFiltered =
    keyword !== '' ||
    filterStatus !== 'semua' ||
    filterKategori !== 'semua' ||
    filterTanggal !== 'semua';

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

  return (
    <div className="laporan-page">
      <div className="laporan-page-header">
        <h1 className="page-title">Daftar Laporan</h1>
        <span className="laporan-count">{filteredLaporan.length} laporan ditemukan</span>
      </div>

      {loading && <div className="empty-state"><p>Memuat data laporan...</p></div>}
      {error && <div className="empty-state"><p>⚠️ {error}</p></div>}

      {!loading && !error && (
        <>
          {/* Search Bar */}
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

            {/* Dropdown Status */}
            <div className="filter-dropdowns">
              <div className="filter-group">
                <SlidersHorizontal size={15} className="filter-icon" />
                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="filter-select"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s === 'semua' ? 'Semua Status' : s.charAt(0).toUpperCase() + s.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dropdown Kategori */}
              <div className="filter-group">
                <select
                  value={filterKategori}
                  onChange={(e) => setFilterKategori(e.target.value)}
                  className="filter-select"
                >
                  {kategoriOptions.map((k) => (
                    <option key={k} value={k}>
                      {k === 'semua' ? 'Semua Kategori' : k}
                    </option>
                  ))}
                </select>
              </div>

              {/* Dropdown Tanggal */}
              <div className="filter-group">
                <Calendar size={15} className="filter-icon" />
                <select
                  value={filterTanggal}
                  onChange={(e) => { setFilterTanggal(e.target.value); setCustomDate(''); }}
                  className="filter-select"
                >
                  <option value="semua">Semua Tanggal</option>
                  <option value="recent">Hari Ini</option>
                  <option value="last7">7 Hari Terakhir</option>
                  <option value="custom">Pilih Tanggal</option>
                </select>
              </div>

              {/* Custom Date Picker */}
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

              {/* Tombol Reset */}
              {isFiltered && (
                <button className="reset-btn" onClick={handleReset}>
                  ✕ Reset Filter
                </button>
              )}
            </div>
          </div>

          <div className="laporan-list">
            {filteredLaporan.length > 0 ? (
              filteredLaporan.map((laporan) => (
                <LaporanCard key={laporan.id_laporan} laporan={laporan} />
              ))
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

