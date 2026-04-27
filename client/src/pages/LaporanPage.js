import React, { useState } from 'react';
import LaporanCard from '../components/LaporanCard';
import dummyLaporan from '../utils/mockData';
import { Search } from 'lucide-react';
import './LaporanPage.css';

const LaporanPage = () => {
  const [keyword, setKeyword] = useState('');

  const filteredLaporan = dummyLaporan.filter((laporan) => {
    return (
      keyword === '' ||
      laporan.judul_laporan.toLowerCase().includes(keyword.toLowerCase()) ||
      laporan.lokasi_alamat.toLowerCase().includes(keyword.toLowerCase())
    );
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

