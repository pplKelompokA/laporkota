import React, { useEffect, useState, useMemo } from 'react';
import { Bar, Pie, Line } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Title, Tooltip, Legend
} from 'chart.js';
import dummyLaporan from './dummyLaporan';

ChartJS.register(
  CategoryScale, LinearScale, BarElement,
  ArcElement, PointElement, LineElement, Title, Tooltip, Legend
);

const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
const CARD_COLORS = { Menunggu:'#3b82f6', Diproses:'#f59e0b', Selesai:'#10b981', Ditolak:'#ef4444' };
const INIT = { status:'semua', periodeTren:'bulanan', dariTanggal:'', sampaiTanggal:'' };

const API_BASE_URL = 'http://localhost:5000';

export default function Statistik() {

  const [laporanData,    setLaporanData]    = useState([]);
  const [filters,        setFilters]        = useState(INIT);
  const [appliedFilters, setAppliedFilters] = useState(INIT);
  const [loading, setLoading] = useState(false);
  const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Fetch laporan data dari API atau gunakan dummy
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // Coba fetch dari API, fallback ke dummy jika gagal
        const response = await fetch(`${API_BASE_URL}/dashboard/filtered-reports?limit=1000`);
        if (response.ok) {
          const data = await response.json();
          // Format data from API response
          const formattedData = (data.data || data).map(item => ({
            id_laporan: item.id,
            judul: item.judul,
            kategori: item.kategori,
            status: item.status,
            tanggal: item.tanggal,
            lokasi: '',
            pelapor: ''
          }));
          setLaporanData(formattedData);
        } else {
          throw new Error('API not available');
        }
      } catch (error) {
        console.warn('Using dummy data:', error.message);
        setLaporanData(dummyLaporan);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Close dropdown ketika click di luar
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

  const filteredData = useMemo(() => {
    return laporanData.filter(item => {
      const cocokStatus = appliedFilters.status === 'semua' || item.status === appliedFilters.status;
      const tgl         = new Date(item.tanggal);
      const cocokDari   = !appliedFilters.dariTanggal   || tgl >= new Date(appliedFilters.dariTanggal);
      const cocokSampai = !appliedFilters.sampaiTanggal || tgl <= new Date(appliedFilters.sampaiTanggal);
      return cocokStatus && cocokDari && cocokSampai;
    });
  }, [laporanData, appliedFilters]);

  const byStatus = useMemo(() => {
    const map = {};
    filteredData.forEach(i => { map[i.status] = (map[i.status] || 0) + 1; });
    return Object.entries(map).map(([_id, total]) => ({ _id, total }));
  }, [filteredData]);

  const byKategori = useMemo(() => {
    const map = {};
    filteredData.forEach(i => { map[i.kategori] = (map[i.kategori] || 0) + 1; });
    return Object.entries(map).map(([_id, total]) => ({ _id, total }));
  }, [filteredData]);

  const byTren = useMemo(() => {
    const map = {};
    filteredData.forEach(item => {
      const d   = new Date(item.tanggal);
      const key = appliedFilters.periodeTren === 'harian'
        ? d.toISOString().slice(0, 10)
        : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([a],[b]) => a.localeCompare(b))
      .map(([key, total]) => {
        if (appliedFilters.periodeTren === 'bulanan') {
          const bln = parseInt(key.split('-')[1], 10);
          return { label: BULAN[bln-1], total };
        }
        return { label: key, total };
      });
  }, [filteredData, appliedFilters.periodeTren]);

  const statusChart = {
    labels: byStatus.map(s => s._id),
    datasets: [{ data: byStatus.map(s => s.total), backgroundColor: byStatus.map(s => CARD_COLORS[s._id] || '#94a3b8') }],
  };
  const kategoriChart = {
    labels: byKategori.map(k => k._id),
    datasets: [{ label:'Jumlah Laporan', data: byKategori.map(k => k.total), backgroundColor: ['#6366f1','#8b5cf6','#ec4899','#f43f5e','#f97316','#14b8a6'] }],
  };
  const trenChart = {
    labels: byTren.map(b => b.label),
    datasets: [{ label:'Laporan', data: byTren.map(b => b.total), borderColor:'#10b981', backgroundColor:'rgba(16,185,129,0.15)', fill:true, tension:0.4 }],
  };

  const setFilter      = (key, val) => setFilters(prev => ({ ...prev, [key]: val }));
  const terapkanFilter = ()         => setAppliedFilters({ ...filters });
  const resetFilter    = ()         => { setFilters(INIT); setAppliedFilters(INIT); };

  // ✅ Export handler — DIPERBAIKI: endpoint & parameter disesuaikan
  const handleExport = async (format) => {
    if (!['excel', 'pdf'].includes(format)) return;

    setExporting(true);
    setExportDropdownOpen(false);

    try {
      const params = new URLSearchParams();

      // Kirim filter yang sedang aktif
      if (appliedFilters.status && appliedFilters.status !== 'semua') {
        params.append('status', appliedFilters.status);
      }
      if (appliedFilters.dariTanggal) {
        params.append('dateFrom', appliedFilters.dariTanggal);
      }
      if (appliedFilters.sampaiTanggal) {
        params.append('dateTo', appliedFilters.sampaiTanggal);
      }

      // ✅ URL yang benar — pisah endpoint per format
      const qs  = params.toString();
      const url = `${API_BASE_URL}/api/export/${format}${qs ? '?' + qs : ''}`;
      console.log('Exporting:', url);

      const response = await fetch(url);

      if (!response.ok) {
        let errorMessage = `Export failed with status ${response.status}`;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorMessage;
        } catch (e) {
          errorMessage = response.statusText || errorMessage;
        }
        throw new Error(errorMessage);
      }

      // Trigger download
      const blob        = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const link        = document.createElement('a');
      link.href         = downloadUrl;
      const timestamp   = new Date().toISOString().slice(0, 10);
      const ext         = format === 'excel' ? 'xlsx' : 'pdf';
      link.download     = `laporkota-statistik-${timestamp}.${ext}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(downloadUrl);

      alert(`✅ Export ${format.toUpperCase()} berhasil! File sedang diunduh...`);
    } catch (error) {
      console.error('Export error:', error);
      alert(`❌ Export gagal: ${error.message}`);
    } finally {
      setExporting(false);
    }
  };

  // Toggle export dropdown
  const toggleExportDropdown = () => {
    setExportDropdownOpen(!exportDropdownOpen);
  };

  return (
    <div style={{ padding:24, background:'#f1f5f9', minHeight:'100vh' }}>

      <div style={{ marginBottom:24, display:'flex', justifyContent:'space-between', alignItems:'center' }}>
        <div>
          <h2 style={{ margin:0, fontSize:24 }}>Dashboard Statistik</h2>
          <p style={{ margin:'4px 0 0', color:'#64748b' }}>Monitoring Laporan Fasilitas Umum Secara Real-Time</p>
        </div>
        {loading && <span style={{ color:'#64748b', fontSize:13 }}>📡 Memuat data...</span>}
      </div>

      {/* FILTER PANEL */}
      <div style={{ background:'white', padding:20, borderRadius:12, marginBottom:24, boxShadow:'0 1px 4px rgba(0,0,0,0.08)' }}>
        <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:16 }}>
          <h4 style={{ margin:0 }}>🔍 Filter &amp; Analisis</h4>
          <div style={{ position:'relative', display:'inline-block' }} data-export-container="true">
            <button
              onClick={toggleExportDropdown}
              disabled={exporting || filteredData.length === 0}
              title={filteredData.length === 0 ? "Tidak ada data untuk di-export" : "Klik untuk pilih format export"}
              style={{
                padding:'10px 20px',
                background:exporting || filteredData.length === 0 ? '#cbd5e1' : '#10b981',
                color:'white',
                border:'none',
                borderRadius:8,
                cursor:exporting || filteredData.length === 0 ? 'not-allowed' : 'pointer',
                fontWeight:600,
                fontSize:14,
                transition:'all 0.3s ease'
              }}
            >
              {exporting ? '⏳ Mengexport...' : '📥 Export Data'}
            </button>

            {exportDropdownOpen && !exporting && filteredData.length > 0 && (
              <div style={{
                position:'absolute',
                top:'calc(100% + 8px)',
                right:0,
                background:'white',
                border:'2px solid #10b981',
                borderRadius:8,
                boxShadow:'0 10px 25px rgba(0,0,0,0.2)',
                zIndex:10000,
                minWidth:200,
                overflow:'hidden'
              }}>
                <button
                  onClick={() => handleExport('excel')}
                  style={{
                    display:'block',
                    width:'100%',
                    padding:'14px 16px',
                    border:'none',
                    background:'white',
                    textAlign:'left',
                    cursor:'pointer',
                    fontSize:14,
                    fontWeight:500,
                    transition:'all 0.2s ease',
                    borderBottom:'1px solid #e2e8f0'
                  }}
                  onMouseEnter={e => {
                    e.target.style.background = '#f0fdf4';
                    e.target.style.color = '#10b981';
                  }}
                  onMouseLeave={e => {
                    e.target.style.background = 'white';
                    e.target.style.color = '#000000';
                  }}
                >
                  📊 Export Excel (.xlsx)
                </button>
                <button
                  onClick={() => handleExport('pdf')}
                  style={{
                    display:'block',
                    width:'100%',
                    padding:'14px 16px',
                    border:'none',
                    background:'white',
                    textAlign:'left',
                    cursor:'pointer',
                    fontSize:14,
                    fontWeight:500,
                    transition:'all 0.2s ease'
                  }}
                  onMouseEnter={e => {
                    e.target.style.background = '#f0fdf4';
                    e.target.style.color = '#10b981';
                  }}
                  onMouseLeave={e => {
                    e.target.style.background = 'white';
                    e.target.style.color = '#000000';
                  }}
                >
                  📄 Export PDF (.pdf)
                </button>
              </div>
            )}
          </div>
        </div>

        <div style={{ display:'flex', gap:16, flexWrap:'wrap', alignItems:'flex-end' }}>

          <div>
            <label style={{ display:'block', fontSize:12, color:'#64748b', marginBottom:4 }}>STATUS</label>
            <select value={filters.status} onChange={e => setFilter('status', e.target.value)}
              style={{ padding:'8px 12px', borderRadius:8, border:'1px solid #e2e8f0', minWidth:150 }}>
              <option value="semua">Semua Status</option>
              <option value="Menunggu">Menunggu</option>
              <option value="Diproses">Diproses</option>
              <option value="Selesai">Selesai</option>
              <option value="Ditolak">Ditolak</option>
            </select>
          </div>

          <div>
            <label style={{ display:'block', fontSize:12, color:'#64748b', marginBottom:4 }}>PERIODE TREN</label>
            <select value={filters.periodeTren} onChange={e => setFilter('periodeTren', e.target.value)}
              style={{ padding:'8px 12px', borderRadius:8, border:'1px solid #e2e8f0', minWidth:150 }}>
              <option value="bulanan">Bulanan</option>
              <option value="harian">Harian</option>
            </select>
          </div>

          <div>
            <label style={{ display:'block', fontSize:12, color:'#64748b', marginBottom:4 }}>DARI TANGGAL</label>
            <input type="date" value={filters.dariTanggal} onChange={e => setFilter('dariTanggal', e.target.value)}
              style={{ padding:'8px 12px', borderRadius:8, border:'1px solid #e2e8f0' }} />
          </div>

          <div>
            <label style={{ display:'block', fontSize:12, color:'#64748b', marginBottom:4 }}>SAMPAI TANGGAL</label>
            <input type="date" value={filters.sampaiTanggal} onChange={e => setFilter('sampaiTanggal', e.target.value)}
              style={{ padding:'8px 12px', borderRadius:8, border:'1px solid #e2e8f0' }} />
          </div>

          <button onClick={terapkanFilter} style={{
            padding:'8px 20px', background:'#3b82f6', color:'white',
            border:'none', borderRadius:8, cursor:'pointer', fontWeight:600, fontSize:14
          }}>
            ✅ Terapkan Filter
          </button>

          <button onClick={resetFilter} style={{
            padding:'8px 16px', background:'#f1f5f9',
            border:'1px solid #e2e8f0', borderRadius:8, cursor:'pointer', fontWeight:500
          }}>
            🔄 Reset Filter
          </button>

        </div>
        <p style={{ margin:'12px 0 0', fontSize:13, color:'#64748b' }}>
          Menampilkan <strong>{filteredData.length}</strong> laporan
        </p>
      </div>

      {/* SUMMARY CARDS */}
      <div style={{ display:'grid', gridTemplateColumns:'repeat(5,1fr)', gap:16, marginBottom:24 }}>
        <div style={{ background:'white', borderRadius:12, padding:20, boxShadow:'0 1px 4px rgba(0,0,0,0.08)', borderTop:'4px solid #6366f1' }}>
          <p style={{ margin:0, color:'#64748b', fontSize:13 }}>Total Laporan</p>
          <h3 style={{ margin:'6px 0 0', fontSize:32, color:'#1e293b' }}>{filteredData.length}</h3>
        </div>
        {['Menunggu','Diproses','Selesai','Ditolak'].map(s => {
          const found = byStatus.find(x => x._id === s);
          return (
            <div key={s} style={{ background:'white', borderRadius:12, padding:20, boxShadow:'0 1px 4px rgba(0,0,0,0.08)', borderTop:`4px solid ${CARD_COLORS[s]}` }}>
              <p style={{ margin:0, color:'#64748b', fontSize:13 }}>{s}</p>
              <h3 style={{ margin:'6px 0 0', fontSize:32, color:'#1e293b' }}>{found ? found.total : 0}</h3>
            </div>
          );
        })}
      </div>

      {/* CHART ROW 1 */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20, marginBottom:20 }}>
        <div style={{ background:'white', padding:24, borderRadius:12, boxShadow:'0 1px 4px rgba(0,0,0,0.08)' }}>
          <h4 style={{ margin:'0 0 16px', color:'#1e293b' }}>📊 Distribusi Laporan Berdasarkan Status</h4>
          {byStatus.length > 0
            ? <div style={{ maxWidth:260, margin:'0 auto' }}>
                <Pie data={statusChart} options={{ plugins:{ legend:{ position:'bottom' } } }} />
              </div>
            : <p style={{ textAlign:'center', color:'#94a3b8', padding:40 }}>Tidak ada data</p>}
        </div>

        <div style={{ background:'white', padding:24, borderRadius:12, boxShadow:'0 1px 4px rgba(0,0,0,0.08)' }}>
          <h4 style={{ margin:'0 0 16px', color:'#1e293b' }}>📁 Perbandingan Laporan Berdasarkan Kategori</h4>
          {byKategori.length > 0
            ? <Bar data={kategoriChart} options={{ responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:true } } }} />
            : <p style={{ textAlign:'center', color:'#94a3b8', padding:40 }}>Tidak ada data</p>}
        </div>
      </div>

      {/* CHART TREN */}
      <div style={{ background:'white', padding:24, borderRadius:12, boxShadow:'0 1px 4px rgba(0,0,0,0.08)' }}>
        <h4 style={{ margin:'0 0 16px', color:'#1e293b' }}>
          📈 Tren Laporan Berdasarkan Waktu 2026 — {appliedFilters.periodeTren === 'harian' ? 'Harian' : 'Bulanan'}
        </h4>
        {byTren.length > 0
          ? <Line data={trenChart} options={{ responsive:true, plugins:{ legend:{ display:false } }, scales:{ y:{ beginAtZero:true } } }} />
          : <p style={{ textAlign:'center', color:'#94a3b8', padding:40 }}>Tidak ada data</p>}
      </div>

    </div>
  );
}
