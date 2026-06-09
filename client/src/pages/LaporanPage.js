import React, { useState, useEffect } from 'react';
import LaporanCard from '../components/LaporanCard';
import { Search, ChevronDown } from 'lucide-react';
import './LaporanPage.css';

const LaporanPage = () => {
  const [laporanList, setLaporanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua Status');
  const [filterKategori, setFilterKategori] = useState('Semua Kategori');
  const [filterTanggal, setFilterTanggal] = useState('Semua Tanggal');

  useEffect(() => {
    const fetchLaporan = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan');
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

  const filteredLaporan = laporanList.filter((laporan) => {
    const matchKeyword =
      keyword === '' ||
      laporan.id_laporan.toLowerCase().includes(keyword.toLowerCase()) ||
      laporan.nama_pelapor.toLowerCase().includes(keyword.toLowerCase()) ||
      laporan.deskripsi.toLowerCase().includes(keyword.toLowerCase());

    const matchStatus =
      filterStatus === 'Semua Status' || laporan.status.toLowerCase() === filterStatus.toLowerCase();

    const matchKategori =
      filterKategori === 'Semua Kategori' || laporan.kategori === filterKategori;

    // Filter tanggal bisa ditambahkan logikanya di sini jika perlu
    return matchKeyword && matchStatus && matchKategori;
  });

  return (
    <div className="laporan-container-v2">
      <div className="laporan-header-v2">
        <div className="title-section">
          <h1 className="page-title-main">Daftar Laporan</h1>
          <span className="report-count-text">{filteredLaporan.length} laporan ditemukan</span>
        </div>
      </div>

      <div className="filter-card-v2">
        <div className="search-bar-v2">
          <Search size={18} className="search-icon-v2" />
          <input 
            type="text" 
            placeholder="Cari berdasarkan judul atau lokasi..." 
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
          />
        </div>
        
        <div className="filter-buttons-v2">
          <div className="filter-pill">
            <span>{filterStatus}</span>
            <ChevronDown size={14} />
          </div>
          <div className="filter-pill">
            <span>{filterKategori}</span>
            <ChevronDown size={14} />
          </div>
          <div className="filter-pill">
            <span>{filterTanggal}</span>
            <ChevronDown size={14} />
          </div>
        </div>
      </div>

      <div className="laporan-list-v2">
        {loading ? (
          <p>Memuat laporan...</p>
        ) : error ? (
          <p>Error: {error}</p>
        ) : filteredLaporan.length > 0 ? (
          filteredLaporan.map((laporan) => (
            <LaporanCard key={laporan.id_laporan} laporan={laporan} />
          ))
        ) : (
          <p className="no-data">Tidak ada laporan ditemukan.</p>
        )}
      </div>
    </div>
  );
};

export default LaporanPage;
