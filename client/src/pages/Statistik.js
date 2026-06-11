import React, { useEffect, useState } from 'react';
import { Bar, Doughnut, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { statistikAPI } from '../services/statistikService';
import { laporanAPI } from '../services/laporanService';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Title, Tooltip, Legend, Filler
);

const INIT = { status: 'semua', kategori: 'semua', periodeTren: 'bulanan', dariTanggal: '', sampaiTanggal: '' };
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

const formatTrendLabel = (label, period) => {
  if (!label) return '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];
  if (period === 'harian') {
    const parts = label.split('-');
    if (parts.length === 3) {
      const [year, month, day] = parts;
      const monthIdx = parseInt(month, 10) - 1;
      return `${parseInt(day, 10)} ${months[monthIdx] || ''} ${year}`;
    }
  } else {
    const parts = label.split('-');
    if (parts.length === 2) {
      const [year, month] = parts;
      const monthIdx = parseInt(month, 10) - 1;
      return `${months[monthIdx] || ''} ${year}`;
    }
  }
  return label;
};

export default function Statistik() {
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState(INIT);
  const [appliedFilters, setAppliedFilters] = useState(INIT);
  
  const [stats, setStats] = useState({
    summary: { total: 0, pending: 0, valid: 0, invalid: 0, processed: 0, completed: 0, completionRate: 0 },
    byStatus: [],
    byCategory: [],
    byTrend: []
  });

  const [loading, setLoading] = useState(true);
  const [loadingCats, setLoadingCats] = useState(false);
  const [error, setError] = useState(null);
  
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Load category options on component mount
  useEffect(() => {
    const fetchCats = async () => {
      try {
        setLoadingCats(true);
        const response = await laporanAPI.getKategoriOptions();
        if (response && response.success) {
          setCategories(response.data || []);
        }
      } catch (err) {
        console.error('Gagal memuat opsi kategori:', err);
      } finally {
        setLoadingCats(false);
      }
    };
    fetchCats();
  }, []);

  // Fetch statistics from backend API when filters change
  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await statistikAPI.getFilteredData(appliedFilters);
        if (response && response.success) {
          setStats(response.data);
        } else {
          throw new Error('Gagal mengambil data dari server.');
        }
      } catch (err) {
        console.error('Error fetching statistics:', err);
        setError(err.message || 'Terjadi kesalahan saat mengambil data statistik.');
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [appliedFilters]);

  // Handle clicking outside to close export dropdown
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (exportDropdownOpen && !e.target.closest('[data-export-container]')) {
        setExportDropdownOpen(false);
      }
    };
    if (exportDropdownOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [exportDropdownOpen]);

  const setFilter = (key, val) => setFilters(prev => ({ ...prev, [key]: val }));
  const terapkanFilter = () => setAppliedFilters({ ...filters });
  const resetFilter = () => {
    setFilters(INIT);
    setAppliedFilters(INIT);
  };

  // Export handler targeting backend routes with parameters
  const handleExport = async (format) => {
    if (!['excel', 'pdf'].includes(format)) return;

    setExporting(true);
    setExportDropdownOpen(false);

    try {
      const params = new URLSearchParams();
      if (appliedFilters.status && appliedFilters.status !== 'semua') {
        params.append('status', appliedFilters.status);
      }
      if (appliedFilters.kategori && appliedFilters.kategori !== 'semua') {
        params.append('kategori', appliedFilters.kategori);
      }
      if (appliedFilters.dariTanggal) {
        params.append('dateFrom', appliedFilters.dariTanggal);
      }
      if (appliedFilters.sampaiTanggal) {
        params.append('dateTo', appliedFilters.sampaiTanggal);
      }

      const qs = params.toString();
      const url = `${API_BASE_URL}/api/export/${format}${qs ? '?' + qs : ''}`;
      console.log('Ekspor data:', url);

      const headers = {};
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const response = await fetch(url, { headers });
      if (!response.ok) {
        throw new Error(`Ekspor gagal dengan kode status: ${response.status}`);
      }

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
      const ext = format === 'excel' ? 'xlsx' : 'pdf';
      link.download = `laporkota_laporan_${timestamp}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      console.error('Ekspor gagal:', err);
      alert(`❌ Gagal mengekspor data: ${err.message}`);
    } finally {
      setExporting(false);
    }
  };

  // Soft and elegant Chart themes
  const statusColors = {
    menunggu: '#94a3b8',  // Slate
    valid: '#38bdf8',     // Sky
    invalid: '#f87171',   // Red
    diproses: '#fbbf24',  // Amber
    selesai: '#34d399',   // Emerald
    diverifikasi: '#38bdf8',
    ditolak: '#f87171'
  };

  const statusLabelsMap = {
    menunggu: 'Menunggu',
    valid: 'Valid',
    invalid: 'Invalid',
    diproses: 'Diproses',
    selesai: 'Selesai',
    diverifikasi: 'Valid',
    ditolak: 'Invalid'
  };

  const statusChart = {
    labels: (stats.byStatus || []).map(s => statusLabelsMap[s._id?.toLowerCase()] || s._id || 'Tidak Diketahui'),
    datasets: [{
      data: (stats.byStatus || []).map(s => s.total),
      backgroundColor: (stats.byStatus || []).map(s => statusColors[s._id?.toLowerCase()] || '#e2e8f0'),
      borderWidth: 2,
      borderColor: '#ffffff'
    }]
  };

  const kategoriChart = {
    labels: (stats.byCategory || []).map(c => c._id || 'Tanpa Kategori'),
    datasets: [{
      label: 'Jumlah Laporan',
      data: (stats.byCategory || []).map(c => c.total),
      backgroundColor: '#818cf8', // Indigo
      hoverBackgroundColor: '#4f46e5',
      borderRadius: 6,
      maxBarThickness: 32
    }]
  };

  const trenChart = {
    labels: (stats.byTrend || []).map(t => formatTrendLabel(t.label, appliedFilters.periodeTren)),
    datasets: [{
      label: 'Jumlah Laporan',
      data: (stats.byTrend || []).map(t => t.total),
      borderColor: '#0d9488', // Teal
      backgroundColor: 'rgba(13, 148, 136, 0.05)',
      fill: true,
      tension: 0.35,
      borderWidth: 2.5,
      pointBackgroundColor: '#0d9488',
      pointBorderColor: '#ffffff',
      pointHoverBackgroundColor: '#ffffff',
      pointHoverBorderColor: '#0d9488',
      pointRadius: 4,
      pointHoverRadius: 6
    }]
  };

  const doughnutOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 16,
          font: { family: '"Inter", sans-serif', size: 12 }
        }
      },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { family: '"Inter", sans-serif', size: 12, weight: 'bold' },
        bodyFont: { family: '"Inter", sans-serif', size: 12 },
        padding: 10,
        cornerRadius: 6
      }
    },
    cutout: '65%'
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { family: '"Inter", sans-serif', size: 12, weight: 'bold' },
        bodyFont: { family: '"Inter", sans-serif', size: 12 },
        padding: 10,
        cornerRadius: 6
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { family: '"Inter", sans-serif', size: 11 } }
      },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: {
          font: { family: '"Inter", sans-serif', size: 11 },
          stepSize: 1,
          beginAtZero: true
        }
      }
    }
  };

  const lineOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#1e293b',
        titleFont: { family: '"Inter", sans-serif', size: 12, weight: 'bold' },
        bodyFont: { family: '"Inter", sans-serif', size: 12 },
        padding: 10,
        cornerRadius: 6
      }
    },
    scales: {
      x: {
        grid: { display: false },
        ticks: { font: { family: '"Inter", sans-serif', size: 11 } }
      },
      y: {
        grid: { color: '#f1f5f9' },
        ticks: {
          font: { family: '"Inter", sans-serif', size: 11 },
          stepSize: 1,
          beginAtZero: true
        }
      }
    }
  };

  const renderEmptyState = (title) => (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      padding: '40px 20px',
      color: '#94a3b8',
      textAlign: 'center',
      fontFamily: '"Inter", sans-serif'
    }}>
      <svg width="48" height="48" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" style={{ marginBottom: 12, color: '#cbd5e1' }}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 13.5h3.86a2.25 2.25 0 012.008 1.24l.885 1.77a2.25 2.25 0 002.007 1.24h1.98a2.25 2.25 0 002.007-1.24l.885-1.77a2.25 2.25 0 012.007-1.24h3.86m-18 0h18a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v4.5A2.25 2.25 0 002.25 13.5zm0 0V16.5A2.25 2.25 0 004.5 18.75h15A2.25 2.25 0 0021.75 16.5V13.5" />
      </svg>
      <p style={{ margin: 0, fontSize: 14, fontWeight: 500, color: '#64748b' }}>{title}</p>
      <p style={{ margin: '4px 0 0', fontSize: 12, color: '#94a3b8' }}>Coba ubah filter atau rentang tanggal Anda.</p>
    </div>
  );

  const summary = stats.summary || { total: 0, pending: 0, valid: 0, invalid: 0, processed: 0, completed: 0, completionRate: 0 };

  return (
    <div style={{ padding: 28, background: '#f8fafc', minHeight: '100vh', fontFamily: '"Inter", system-ui, -apple-system, sans-serif' }}>
      
      {/* HEADER PAGE */}
      <div style={{ marginBottom: 28, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h2 style={{ margin: 0, fontSize: 26, fontWeight: 700, color: '#1e293b', letterSpacing: '-0.02em' }}>Statistik</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: 14 }}>Monitoring laporan fasilitas umum secara real-time.</p>
        </div>
        {loading && <span style={{ color: '#0284c7', fontSize: 13, display: 'flex', alignItems: 'center', gap: 6, fontWeight: 500 }}>
          <svg style={{ animation: 'spin 1s linear infinite' }} width="16" height="16" fill="none" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" strokeDasharray="32" strokeDashoffset="8" style={{ opacity: 0.2 }} />
            <path fill="currentColor" d="M12 2C6.47715 2 2 6.47715 2 12C2 13.889 2.52795 15.658 3.44702 17.156L5.15601 16.147C4.42896 14.957 4 13.53 4 12C4 7.58172 7.58172 4 12 4V2Z" />
          </svg>
          Memuat data...
        </span>}
      </div>

      {/* ERROR MESSAGE PANEL */}
      {error && (
        <div style={{ background: '#fef2f2', border: '1px solid #fee2e2', color: '#991b1b', padding: '12px 16px', borderRadius: 8, marginBottom: 24, fontSize: 14 }}>
          ⚠️ {error}
        </div>
      )}

      {/* METRIC CARDS RINGKAS */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
        gap: 16,
        marginBottom: 28
      }}>
        {/* Total Card */}
        <div style={{ background: 'white', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', borderTop: '4px solid #6366f1' }}>
          <p style={{ margin: 0, color: '#64748b', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Total Laporan</p>
          <h3 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 700, color: '#1e293b' }}>{summary.total}</h3>
        </div>

        {/* Menunggu Card */}
        <div style={{ background: 'white', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', borderTop: '4px solid #94a3b8' }}>
          <p style={{ margin: 0, color: '#64748b', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Menunggu</p>
          <h3 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 700, color: '#1e293b' }}>{summary.pending}</h3>
        </div>

        {/* Valid Card */}
        <div style={{ background: 'white', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', borderTop: '4px solid #38bdf8' }}>
          <p style={{ margin: 0, color: '#64748b', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Valid</p>
          <h3 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 700, color: '#1e293b' }}>{summary.valid}</h3>
        </div>

        {/* Invalid Card */}
        <div style={{ background: 'white', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', borderTop: '4px solid #f87171' }}>
          <p style={{ margin: 0, color: '#64748b', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Invalid</p>
          <h3 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 700, color: '#1e293b' }}>{summary.invalid}</h3>
        </div>

        {/* Diproses Card */}
        <div style={{ background: 'white', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', borderTop: '4px solid #fbbf24' }}>
          <p style={{ margin: 0, color: '#64748b', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Diproses</p>
          <h3 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 700, color: '#1e293b' }}>{summary.processed}</h3>
        </div>

        {/* Selesai Card */}
        <div style={{ background: 'white', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', borderTop: '4px solid #34d399' }}>
          <p style={{ margin: 0, color: '#64748b', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Selesai</p>
          <h3 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 700, color: '#1e293b' }}>{summary.completed}</h3>
        </div>

        {/* Completion Rate Card */}
        <div style={{ background: 'white', borderRadius: 12, padding: 18, border: '1px solid #e2e8f0', borderTop: '4px solid #10b981' }}>
          <p style={{ margin: 0, color: '#64748b', fontSize: 12, fontWeight: 500, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Penyelesaian</p>
          <h3 style={{ margin: '6px 0 0', fontSize: 28, fontWeight: 700, color: '#10b981' }}>{summary.completionRate}%</h3>
        </div>
      </div>

      {/* FILTER & ANALISIS PANEL */}
      <div style={{ background: 'white', padding: 22, borderRadius: 12, marginBottom: 28, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
          <h4 style={{ margin: 0, fontSize: 16, fontWeight: 600, color: '#1e293b' }}>🔍 Filter &amp; Analisis Laporan</h4>
          
          {/* EXPORT DATA DROPDOWN */}
          <div style={{ position: 'relative', display: 'inline-block' }} data-export-container="true">
            <button
              onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
              disabled={exporting || stats.summary.total === 0}
              title={stats.summary.total === 0 ? "Tidak ada data untuk di-export" : "Klik untuk memilih format ekspor"}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '9px 16px',
                background: exporting || stats.summary.total === 0 ? '#e2e8f0' : '#10b981',
                color: exporting || stats.summary.total === 0 ? '#94a3b8' : 'white',
                border: 'none',
                borderRadius: 8,
                cursor: exporting || stats.summary.total === 0 ? 'not-allowed' : 'pointer',
                fontWeight: 600,
                fontSize: 13.5,
                transition: 'all 0.2s ease-in-out'
              }}
            >
              <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
              </svg>
              {exporting ? 'Mengunduh...' : 'Unduh Data'}
            </button>

            {exportDropdownOpen && !exporting && stats.summary.total > 0 && (
              <div style={{
                position: 'absolute',
                top: 'calc(100% + 8px)',
                right: 0,
                background: 'white',
                border: '1px solid #e2e8f0',
                borderRadius: 8,
                boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                zIndex: 1000,
                minWidth: 190,
                overflow: 'hidden'
              }}>
                <button
                  onClick={() => handleExport('excel')}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '11px 14px',
                    border: 'none',
                    background: 'white',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 500,
                    color: '#334155',
                    transition: 'all 0.15s ease'
                  }}
                  onMouseEnter={e => {
                    e.target.style.background = '#f0fdf4';
                    e.target.style.color = '#16a34a';
                  }}
                  onMouseLeave={e => {
                    e.target.style.background = 'white';
                    e.target.style.color = '#334155';
                  }}
                >
                  🟢 Ekspor ke Excel (.xlsx)
                </button>
                <button
                  onClick={() => handleExport('pdf')}
                  style={{
                    display: 'block',
                    width: '100%',
                    padding: '11px 14px',
                    border: 'none',
                    background: 'white',
                    textAlign: 'left',
                    cursor: 'pointer',
                    fontSize: 13,
                    fontWeight: 500,
                    color: '#334155',
                    transition: 'all 0.15s ease',
                    borderTop: '1px solid #f1f5f9'
                  }}
                  onMouseEnter={e => {
                    e.target.style.background = '#fef2f2';
                    e.target.style.color = '#dc2626';
                  }}
                  onMouseLeave={e => {
                    e.target.style.background = 'white';
                    e.target.style.color = '#334155';
                  }}
                >
                  🔴 Ekspor ke PDF (.pdf)
                </button>
              </div>
            )}
          </div>
        </div>

        {/* INPUT INPUT FILTER */}
        <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'flex-end' }}>
          
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Status</label>
            <select value={filters.status} onChange={e => setFilter('status', e.target.value)}
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none', minWidth: 160, fontSize: 13, background: 'white', color: '#334155' }}>
              <option value="semua">Semua Status</option>
              <option value="menunggu">Menunggu</option>
              <option value="valid">Valid</option>
              <option value="invalid">Invalid</option>
              <option value="diproses">Diproses</option>
              <option value="selesai">Selesai</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Kategori</label>
            <select value={filters.kategori} onChange={e => setFilter('kategori', e.target.value)} disabled={loadingCats}
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none', minWidth: 170, fontSize: 13, background: 'white', color: '#334155' }}>
              <option value="semua">Semua Kategori</option>
              {categories.map((cat, i) => (
                <option key={i} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Periode Tren</label>
            <select value={filters.periodeTren} onChange={e => setFilter('periodeTren', e.target.value)}
              style={{ padding: '9px 12px', borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none', minWidth: 130, fontSize: 13, background: 'white', color: '#334155' }}>
              <option value="bulanan">Bulanan</option>
              <option value="harian">Harian</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Dari Tanggal</label>
            <input type="date" value={filters.dariTanggal} onChange={e => setFilter('dariTanggal', e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none', fontSize: 13, color: '#334155' }} />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 600, color: '#64748b', marginBottom: 6, textTransform: 'uppercase', letterSpacing: '0.02em' }}>Sampai Tanggal</label>
            <input type="date" value={filters.sampaiTanggal} onChange={e => setFilter('sampaiTanggal', e.target.value)}
              style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #cbd5e1', outline: 'none', fontSize: 13, color: '#334155' }} />
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={terapkanFilter} style={{
              padding: '9px 18px', background: '#3b82f6', color: 'white', border: 'none',
              borderRadius: 8, cursor: 'pointer', fontWeight: 600, fontSize: 13.5, transition: 'all 0.15s'
            }}
            onMouseEnter={e => e.target.style.background = '#2563eb'}
            onMouseLeave={e => e.target.style.background = '#3b82f6'}>
              Terapkan Filter
            </button>

            <button onClick={resetFilter} style={{
              padding: '9px 16px', background: '#f1f5f9', color: '#475569', border: '1px solid #cbd5e1',
              borderRadius: 8, cursor: 'pointer', fontWeight: 500, fontSize: 13.5, transition: 'all 0.15s'
            }}
            onMouseEnter={e => e.target.style.background = '#e2e8f0'}
            onMouseLeave={e => e.target.style.background = '#f1f5f9'}>
              Reset
            </button>
          </div>

        </div>
      </div>

      {/* CHART SECTION ROW 1 */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 24, marginBottom: 24 }}>
        
        {/* Card Doughnut Status */}
        <div style={{ background: 'white', padding: 24, borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <h4 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600, color: '#1e293b' }}>📊 Distribusi Laporan Berdasarkan Status</h4>
          <div style={{ height: 280, position: 'relative' }}>
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontFamily: '"Inter", sans-serif' }}>
                <span style={{ fontSize: 14 }}>Memuat data...</span>
              </div>
            ) : (stats.byStatus || []).length > 0 ? (
              <Doughnut data={statusChart} options={doughnutOptions} />
            ) : (
              renderEmptyState('Tidak ada data distribusi status.')
            )}
          </div>
        </div>

        {/* Card Bar Kategori */}
        <div style={{ background: 'white', padding: 24, borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
          <h4 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600, color: '#1e293b' }}>📁 Perbandingan Laporan Berdasarkan Kategori</h4>
          <div style={{ height: 280, position: 'relative' }}>
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontFamily: '"Inter", sans-serif' }}>
                <span style={{ fontSize: 14 }}>Memuat data...</span>
              </div>
            ) : (stats.byCategory || []).length > 0 ? (
              <Bar data={kategoriChart} options={barOptions} />
            ) : (
              renderEmptyState('Tidak ada data perbandingan kategori.')
            )}
          </div>
        </div>

      </div>

      {/* CHART SECTION ROW 2 - TREND LINE CHART */}
      <div style={{ background: 'white', padding: 24, borderRadius: 12, border: '1px solid #e2e8f0', boxShadow: '0 1px 3px rgba(0,0,0,0.02)' }}>
        <h4 style={{ margin: '0 0 20px', fontSize: 15, fontWeight: 600, color: '#1e293b' }}>
          📈 Tren Laporan Berdasarkan Waktu ({appliedFilters.periodeTren === 'harian' ? 'Harian' : 'Bulanan'})
        </h4>
        <div style={{ height: 300, position: 'relative' }}>
          {loading ? (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#94a3b8', fontFamily: '"Inter", sans-serif' }}>
              <span style={{ fontSize: 14 }}>Memuat data...</span>
            </div>
          ) : (stats.byTrend || []).length > 0 ? (
            <Line data={trenChart} options={lineOptions} />
          ) : (
            renderEmptyState('Tidak ada data tren laporan untuk periode ini.')
          )}
        </div>
      </div>

      {/* KEYFRAMES FOR LOADING SPINNER */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}} />

    </div>
  );
}

