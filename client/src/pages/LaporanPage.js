import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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

const LaporanPage = () => {
  const navigate = useNavigate();
  const [laporanList, setLaporanList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [keyword, setKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('Semua Status');
  const [filterKategori, setFilterKategori] = useState('Semua Kategori');
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'map'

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

  const filteredLaporan = laporanList.filter((laporan) => {
    const titleMatch = laporan.judul_laporan ? laporan.judul_laporan.toLowerCase().includes(keyword.toLowerCase()) : false;
    const descMatch = laporan.deskripsi ? laporan.deskripsi.toLowerCase().includes(keyword.toLowerCase()) : false;
    
    const matchKeyword = keyword === '' || titleMatch || descMatch;

    const statusVal = laporan.status_laporan || laporan.status || '';
    const matchStatus = filterStatus === 'Semua Status' || statusVal.toLowerCase() === filterStatus.toLowerCase();

    const katVal = laporan.kategori || laporan.id_kategori || '';
    const matchKategori = filterKategori === 'Semua Kategori' || katVal === filterKategori || (laporan.Kategori && laporan.Kategori.nama_kategori === filterKategori);

    return matchKeyword && matchStatus && matchKategori;
  });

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
        
        <div className="filter-buttons-v2" style={{ display: 'flex', gap: '10px' }}>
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
        </div>
      </div>

      {viewMode === 'list' ? (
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
