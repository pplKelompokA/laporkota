import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Clock, Loader, CheckCircle, XCircle, Building2, HardHat, Lightbulb, Leaf, Waves, Landmark, Flame, Shield } from 'lucide-react';
import LaporanCard from '../components/LaporanCard';
import { KATEGORI_INSTANSI_LIST } from '../utils/instansiMap';
import './UserDashboard.css';

// SVG icon representatif per instansi (lebih profesional dari emoji)
const INSTANSI_ICONS = {
  'KAT-01':  HardHat,   // Dinas PU  — helm konstruksi
  'KAT-02':  Lightbulb, // Dishub    — lampu penerangan
  'KAT-03':  Leaf,      // DLH       — daun/lingkungan
  'KAT-04':  Waves,     // DPUPR     — gelombang/air
  'KAT-05':  Landmark,  // Disperum  — gedung fasilitas
  'KAT-BEN': Flame,     // BPBD      — api/bencana
  'KAT-KMN': Shield,    // Satpol PP — perisai keamanan
};

const UserDashboard = () => {
  const [laporanList, setLaporanList] = useState([]);
  const [stats, setStats] = useState({ total: 0, hari_ini: 0, menunggu: 0, diproses: 0, selesai: 0, ditolak: 0 });
  const [selectedInstansi, setSelectedInstansi] = useState(null);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan/stats');
        const json = await res.json();
        setStats(json.data || json);
      } catch (err) {
        console.error('Gagal fetch stats:', err.message);
      }
    };

    const fetchLaporan = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/laporan');
        const json = await res.json();
        const dataList = json.data || json;
        // Ambil 3 laporan terbaru
        setLaporanList(Array.isArray(dataList) ? dataList.slice(0, 3) : []);
      } catch (err) {
        console.error('Gagal fetch laporan:', err.message);
      }
    };

    fetchStats();
    fetchLaporan();
  }, []);

  return (
    <div className="dashboard-wrapper-v2">
      <h1 className="dashboard-title-v2">Laporan Statistik Harian</h1>
      
      <div className="stats-grid-v2">
        <div className="stat-card-v2 card-hari-ini">
          <div className="stat-icon-v2"><FileText size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.hari_ini || 0}</span>
            <span className="stat-label-v2">LAPORAN HARI INI</span>
          </div>
        </div>
        <div className="stat-card-v2 card-menunggu">
          <div className="stat-icon-v2"><Clock size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.menunggu || 0}</span>
            <span className="stat-label-v2">MENUNGGU</span>
          </div>
        </div>
        <div className="stat-card-v2 card-diproses">
          <div className="stat-icon-v2"><Loader size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.diproses || 0}</span>
            <span className="stat-label-v2">DIPROSES</span>
          </div>
        </div>
        <div className="stat-card-v2 card-selesai">
          <div className="stat-icon-v2"><CheckCircle size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.selesai || 0}</span>
            <span className="stat-label-v2">SELESAI</span>
          </div>
        </div>
        <div className="stat-card-v2 card-ditolak">
          <div className="stat-icon-v2"><XCircle size={24} /></div>
          <div className="stat-content-v2">
            <span className="stat-value-v2">{stats.ditolak || 0}</span>
            <span className="stat-label-v2">DITOLAK</span>
          </div>
        </div>
      </div>

      {/* ── Section Instansi Penanggung Jawab ── */}
      <div className="instansi-section-v2">
        <h2 className="section-title-v2">Instansi Penanggung Jawab</h2>
        <div className="instansi-grid-v2">
          {KATEGORI_INSTANSI_LIST.map((item) => {
              const InstansiIcon = INSTANSI_ICONS[item.id] || Building2;
              return (
                <div
                  key={item.id}
                  className="instansi-card-v2"
                  onClick={() => setSelectedInstansi(item)}
                  style={{
                    background: item.bg,
                    borderColor: item.border,
                    '--card-color': item.color,
                    cursor: 'pointer',
                  }}
                >
                  <div className="instansi-card-icon-wrap" style={{ background: item.color + '18', border: `1.5px solid ${item.border}` }}>
                    <InstansiIcon size={20} color={item.color} strokeWidth={1.8} />
                  </div>
                  <div className="instansi-card-body">
                    <span className="instansi-card-kategori" style={{ color: item.color }}>{item.kategori}</span>
                    <span className="instansi-card-nama">{item.singkatan}</span>
                    <span className="instansi-card-fullname">{item.nama}</span>
                  </div>
                  <div className="instansi-card-accent" style={{ background: item.color }} />
                </div>
              );
            })}
        </div>
      </div>

      <div className="latest-reports-section-v2">
        <h2 className="section-title-v2">Daftar Laporan Terbaru</h2>
        
        <div className="reports-column-v2">
          {laporanList.length > 0 ? (
            laporanList.map((laporan) => (
              <LaporanCard key={laporan.id_laporan} laporan={laporan} />
            ))
          ) : (
            <p className="no-data-text">Belum ada laporan terbaru.</p>
          )}
        </div>

        {laporanList.length > 0 && (
          <div className="view-all-wrapper-v2">
            <Link to="/laporan" className="btn-view-all-v2">Lihat Semua Laporan →</Link>
          </div>
        )}
      </div>

      {/* ── Modal Instansi ── */}
      {selectedInstansi && (() => {
        const ModalIcon = INSTANSI_ICONS[selectedInstansi.id] || Building2;
        return (
          <div className="db-instansi-overlay" onClick={() => setSelectedInstansi(null)}>
            <div className="db-instansi-modal" onClick={e => e.stopPropagation()}>
              <button className="db-instansi-close" onClick={() => setSelectedInstansi(null)}>✕</button>

              <div className="db-instansi-modal-header" style={{ borderBottomColor: selectedInstansi.border }}>
                <div className="db-instansi-modal-icon-wrap" style={{ background: selectedInstansi.color + '18', border: `1.5px solid ${selectedInstansi.border}` }}>
                  <ModalIcon size={32} color={selectedInstansi.color} strokeWidth={1.8} />
                </div>
                <div>
                  <p className="db-instansi-modal-singkatan" style={{ color: selectedInstansi.color }}>
                    {selectedInstansi.singkatan}
                  </p>
                  <h2 className="db-instansi-modal-nama">{selectedInstansi.nama}</h2>
                </div>
              </div>

              <div className="db-instansi-modal-tag" style={{ background: selectedInstansi.color + '15', border: `1px solid ${selectedInstansi.border}` }}>
                  <span style={{ color: '#64748b', fontWeight: 600, marginRight: '4px' }}>Menangani kategori:</span>
                  {selectedInstansi.kategoris && selectedInstansi.kategoris.map((k, i) => (
                    <span key={i} style={{ color: selectedInstansi.color, fontWeight: 700 }}>
                      {i > 0 && <span style={{ color: '#94a3b8', fontWeight: 400, margin: '0 4px' }}>·</span>}
                      {k}
                    </span>
                  ))}
              </div>

              <p className="db-instansi-modal-deskripsi">{selectedInstansi.deskripsi}</p>

              <div className="db-instansi-modal-tugas">
                <p className="db-instansi-modal-tugas-title">Tanggung Jawab Utama</p>
                <ul>
                  {selectedInstansi.tugas.map((t, i) => (
                    <li key={i} style={{ color: selectedInstansi.color }}>
                      <span>✓</span> <span style={{ color: '#334155' }}>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button
                className="db-instansi-modal-close-btn"
                style={{ background: selectedInstansi.color }}
                onClick={() => setSelectedInstansi(null)}
              >
                Tutup
              </button>
            </div>
          </div>
        );
      })()}
    </div>
  );
};

export default UserDashboard;
