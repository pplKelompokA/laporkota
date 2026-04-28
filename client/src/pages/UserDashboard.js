import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { SlidersHorizontal, ChevronDown, Calendar, FileText, Clock, Loader, CheckCircle, XCircle } from 'lucide-react';
import LaporanCard from '../components/LaporanCard';
import './UserDashboard.css';

const filterOptions = [
  { id: 'today', label: 'Recent (Today)' },
  { id: '7days', label: '7 Hari Terakhir' },
  { id: '30days', label: '30 Hari Terakhir' },
  { id: 'custom', label: 'Custom Date' },
];

const UserDashboard = () => {
  const [laporanList, setLaporanList] = useState([]);
  const [stats, setStats] = useState({ hari_ini: 0, menunggu: 0, diproses: 0, selesai: 0, ditolak: 0, total: 0 });

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/laporan/stats');
        const data = await res.json();
        setStats(data);
      } catch (err) {
        console.error('Gagal fetch stats:', err.message);
      }
    };
    fetchStats();
  }, []);

  useEffect(() => {
    const fetchLaporan = async () => {
      try {
        const res = await fetch('/api/laporan');
        const data = await res.json();
        // Ambil 3 laporan terbaru saja
        setLaporanList(data.slice(0, 3));
      } catch (err) {
        console.error('Gagal fetch laporan:', err.message);
      }
    };
    fetchLaporan();
  }, []);

  const [filterOpen, setFilterOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState(null);
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const filterRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (filterRef.current && !filterRef.current.contains(e.target)) {
        setFilterOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelectFilter = (optionId) => {
    setSelectedFilter(optionId);
    // Tetap buka dropdown jika Custom Date agar date picker tampil
    if (optionId !== 'custom') {
      setFilterOpen(false);
    }
  };

  const activeLabel = filterOptions.find(o => o.id === selectedFilter)?.label;

  return (
    <div className="dashboard-container">
      {/* Stat Cards */}
      <div className="stat-cards">
        <div className="stat-card stat-today">
          <div className="stat-icon-wrap"><FileText size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.hari_ini}</span>
            <span className="stat-label">Laporan Hari Ini</span>
          </div>
        </div>
        <div className="stat-card stat-menunggu">
          <div className="stat-icon-wrap"><Clock size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.menunggu}</span>
            <span className="stat-label">Menunggu</span>
          </div>
        </div>
        <div className="stat-card stat-diproses">
          <div className="stat-icon-wrap"><Loader size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.diproses}</span>
            <span className="stat-label">Diproses</span>
          </div>
        </div>
        <div className="stat-card stat-selesai">
          <div className="stat-icon-wrap"><CheckCircle size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.selesai}</span>
            <span className="stat-label">Selesai</span>
          </div>
        </div>
        <div className="stat-card stat-ditolak">
          <div className="stat-icon-wrap"><XCircle size={22} /></div>
          <div className="stat-info">
            <span className="stat-number">{stats.ditolak}</span>
            <span className="stat-label">Ditolak</span>
          </div>
        </div>
      </div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Daftar Laporan Terbaru</h2>

          <div className="filter-wrapper" ref={filterRef}>
            <button
              id="filter-btn"
              className={`filter-btn ${filterOpen ? 'active' : ''}`}
              onClick={() => setFilterOpen(prev => !prev)}
            >
              <SlidersHorizontal size={15} />
              <span>{activeLabel || 'Filter'}</span>
              <ChevronDown size={14} className={`filter-chevron ${filterOpen ? 'open' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {filterOpen && (
              <div className="filter-dropdown" id="filter-dropdown-menu">
                {filterOptions.map((opt) => (
                  <button
                    key={opt.id}
                    className={`filter-option ${selectedFilter === opt.id ? 'selected' : ''}`}
                    onClick={() => handleSelectFilter(opt.id)}
                    id={`filter-option-${opt.id}`}
                  >
                    {opt.label}
                  </button>
                ))}

                {/* Custom Date Picker — muncul saat pilih Custom Date */}
                {selectedFilter === 'custom' && (
                  <div className="custom-date-picker">
                    <div className="date-range-row">
                      <div className="date-field">
                        <label htmlFor="date-from">
                          <Calendar size={12} /> Dari
                        </label>
                        <input
                          type="date"
                          id="date-from"
                          value={customFrom}
                          onChange={(e) => setCustomFrom(e.target.value)}
                        />
                      </div>
                      <div className="date-field">
                        <label htmlFor="date-to">
                          <Calendar size={12} /> Sampai
                        </label>
                        <input
                          type="date"
                          id="date-to"
                          value={customTo}
                          onChange={(e) => setCustomTo(e.target.value)}
                        />
                      </div>
                    </div>
                    <button className="apply-date-btn" id="apply-custom-date">
                      Terapkan
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="reports-list">
          {laporanList.map((laporan) => (
            <LaporanCard key={laporan.id_laporan} laporan={laporan} />
          ))}
        </div>

        <div className="view-more-wrapper">
          <Link to="/laporan" className="view-more-btn">Lihat Semua Laporan →</Link>
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
