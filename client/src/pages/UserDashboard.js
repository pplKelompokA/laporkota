import React, { useState, useRef, useEffect } from 'react';
import { SlidersHorizontal, ChevronDown } from 'lucide-react';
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
    setFilterOpen(false);
  };

  const activeLabel = filterOptions.find(o => o.id === selectedFilter)?.label;

  return (
    <div className="dashboard-container">
      <div className="dashboard-hero-widget"></div>

      <div className="dashboard-section">
        <div className="section-header">
          <h2 className="section-title">Daftar Laporan</h2>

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
