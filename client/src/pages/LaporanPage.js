import React, { useState } from 'react';
import LaporanCard from '../components/LaporanCard';
import dummyLaporan from '../utils/mockData';
import { Search, SlidersHorizontal } from 'lucide-react';
import './LaporanPage.css';

const STATUS_OPTIONS = ['semua', 'menunggu', 'diproses', 'selesai', 'ditolak'];

const LaporanPage = () => {
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('semua');

  const filteredLaporan = dummyLaporan.filter((laporan) => {
    const matchKeyword =
      keyword === '' ||
      laporan.judul_laporan.toLowerCase().includes(keyword.toLowerCase()) ||
      laporan.lokasi_alamat.toLowerCase().includes(keyword.toLowerCase());

    const matchStatus =
      filterStatus === 'semua' || laporan.status_laporan === filterStatus;

    return matchKeyword && matchStatus;
  });

  return (
    <div className="laporan-page">
      <div className="laporan-page-header">
        <h1 className="page-title">Daftar Laporan</h1>
        <span className="laporan-count">{filteredLaporan.length} laporan ditemukan</span>
      </div>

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
    </div>
  );
};

export default LaporanPage;

