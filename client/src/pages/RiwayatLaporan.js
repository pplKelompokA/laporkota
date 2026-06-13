import React, { useState } from 'react';
import './RiwayatLaporan.css';
import LaporanCard from '../components/LaporanCard';

const RiwayatLaporan = () => {
  const [waNumber, setWaNumber] = useState('');
  const [laporan, setLaporan] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSearch = async () => {
    if (!waNumber.trim()) {
      setError('Nomor WhatsApp wajib diisi.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`http://localhost:5000/api/laporan/history?wa=${waNumber}`);
      const data = await response.json();

      if (!response.ok) {
        setError(data.error || data.message);
        setLaporan([]);
      } else {
        setLaporan(data);
      }
    } catch (err) {
      setError('Terjadi kesalahan saat mengambil data.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="riwayat-laporan">
      <h1>Riwayat Laporan Saya</h1>
      <div className="search-bar">
        <input
          type="text"
          placeholder="Masukkan Nomor WhatsApp"
          value={waNumber}
          onChange={(e) => setWaNumber(e.target.value)}
        />
        <button onClick={handleSearch} disabled={loading}>
          {loading ? 'Mencari...' : 'Cari'}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
      <div className="laporan-list">
        {laporan.length > 0 ? (
          laporan.map((item) => <LaporanCard key={item.id_laporan} laporan={item} />)
        ) : (
          !loading && <p className="empty-state">Tidak ada laporan ditemukan.</p>
        )}
      </div>
    </div>
  );
};

export default RiwayatLaporan;