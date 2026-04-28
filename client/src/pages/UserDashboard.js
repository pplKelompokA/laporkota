import React, { useState, useRef, useEffect } from 'react';
import { SlidersHorizontal, ChevronDown, Calendar } from 'lucide-react';
import ReportCard from '../components/ReportCard';
import './UserDashboard.css';

const filterOptions = [
  { id: 'today', label: 'Recent (Today)' },
  { id: '7days', label: '7 Hari Terakhir' },
  { id: '30days', label: '30 Hari Terakhir' },
  { id: 'custom', label: 'Custom Date' },
];

const UserDashboard = () => {
  const dummyReports = [
    {
      id: 1,
      title: 'Jalan Berlubang di Jl. Sudirman',
      description: 'Terdapat lubang besar di tengah jalan yang sangat membahayakan pengendara.',
      date: '14 April 2025'
    },
    {
      id: 2,
      title: 'Lampu Jalan Mati di Gang Mawar',
      description: 'Lampu penerangan jalan sudah mati sejak seminggu yang lalu dan belum diperbaiki.',
      date: '15 April 2025'
    }
  ];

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
      <div className="dashboard-hero-widget"></div>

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
          {dummyReports.map((report) => (
            <ReportCard
              key={report.id}
              title={report.title}
              description={report.description}
              date={report.date}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
