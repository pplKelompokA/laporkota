import React, { useState, useEffect, useCallback, useMemo } from "react";
import "../styles/AdminDashboard.css";
import SummaryCards from "../components/dashboard/SummaryCards";
import ChartSection from "../components/dashboard/ChartSection";
import PriorityReports from "../components/dashboard/PriorityReports";
import RecentActivities from "../components/dashboard/RecentActivities";
import FilterPanel from "../components/dashboard/FilterPanel";

const DUMMY_LAPORAN = [
  { _id:'1',  status:'Menunggu', kategori:'Jalan Rusak', tanggal:'2026-01-05', votes:45 },
  { _id:'2',  status:'Diproses', kategori:'Lampu Mati',  tanggal:'2026-01-12', votes:38 },
  { _id:'3',  status:'Selesai',  kategori:'Sampah',      tanggal:'2026-01-20', votes:20 },
  { _id:'4',  status:'Ditolak',  kategori:'Banjir',      tanggal:'2026-01-28', votes:10 },
  { _id:'5',  status:'Menunggu', kategori:'Vandalisme',  tanggal:'2026-02-03', votes:31 },
  { _id:'6',  status:'Selesai',  kategori:'Jalan Rusak', tanggal:'2026-02-14', votes:27 },
  { _id:'7',  status:'Diproses', kategori:'Sampah',      tanggal:'2026-02-22', votes:19 },
  { _id:'8',  status:'Menunggu', kategori:'Lampu Mati',  tanggal:'2026-03-01', votes:15 },
  { _id:'9',  status:'Selesai',  kategori:'Banjir',      tanggal:'2026-03-10', votes:22 },
  { _id:'10', status:'Ditolak',  kategori:'Lainnya',     tanggal:'2026-03-18', votes:8  },
  { _id:'11', status:'Selesai',  kategori:'Jalan Rusak', tanggal:'2026-04-02', votes:33 },
  { _id:'12', status:'Menunggu', kategori:'Vandalisme',  tanggal:'2026-04-15', votes:17 },
  { _id:'13', status:'Diproses', kategori:'Sampah',      tanggal:'2026-04-25', votes:12 },
  { _id:'14', status:'Selesai',  kategori:'Lampu Mati',  tanggal:'2026-05-08', votes:29 },
  { _id:'15', status:'Menunggu', kategori:'Banjir',      tanggal:'2026-05-19', votes:41 },
  { _id:'16', status:'Ditolak',  kategori:'Jalan Rusak', tanggal:'2026-05-27', votes:6  },
  { _id:'17', status:'Selesai',  kategori:'Lainnya',     tanggal:'2026-06-06', votes:14 },
  { _id:'18', status:'Diproses', kategori:'Sampah',      tanggal:'2026-06-14', votes:23 },
  { _id:'19', status:'Menunggu', kategori:'Vandalisme',  tanggal:'2026-06-23', votes:36 },
  { _id:'20', status:'Selesai',  kategori:'Jalan Rusak', tanggal:'2026-07-04', votes:18 },
  { _id:'21', status:'Ditolak',  kategori:'Lampu Mati',  tanggal:'2026-07-13', votes:9  },
  { _id:'22', status:'Selesai',  kategori:'Banjir',      tanggal:'2026-07-22', votes:25 },
  { _id:'23', status:'Menunggu', kategori:'Sampah',      tanggal:'2026-08-01', votes:32 },
  { _id:'24', status:'Diproses', kategori:'Jalan Rusak', tanggal:'2026-08-11', votes:44 },
  { _id:'25', status:'Selesai',  kategori:'Lainnya',     tanggal:'2026-08-20', votes:11 },
  { _id:'26', status:'Menunggu', kategori:'Vandalisme',  tanggal:'2026-09-03', votes:28 },
  { _id:'27', status:'Selesai',  kategori:'Jalan Rusak', tanggal:'2026-09-15', votes:37 },
  { _id:'28', status:'Ditolak',  kategori:'Sampah',      tanggal:'2026-09-24', votes:5  },
  { _id:'29', status:'Diproses', kategori:'Lampu Mati',  tanggal:'2026-10-07', votes:16 },
  { _id:'30', status:'Selesai',  kategori:'Banjir',      tanggal:'2026-10-16', votes:39 },
  { _id:'31', status:'Menunggu', kategori:'Jalan Rusak', tanggal:'2026-10-25', votes:21 },
  { _id:'32', status:'Selesai',  kategori:'Lainnya',     tanggal:'2026-11-04', votes:13 },
  { _id:'33', status:'Diproses', kategori:'Vandalisme',  tanggal:'2026-11-13', votes:26 },
  { _id:'34', status:'Menunggu', kategori:'Sampah',      tanggal:'2026-11-22', votes:34 },
  { _id:'35', status:'Selesai',  kategori:'Jalan Rusak', tanggal:'2026-12-03', votes:42 },
  { _id:'36', status:'Ditolak',  kategori:'Banjir',      tanggal:'2026-12-12', votes:7  },
  { _id:'37', status:'Selesai',  kategori:'Lampu Mati',  tanggal:'2026-12-20', votes:30 },
  { _id:'38', status:'Menunggu', kategori:'Lainnya',     tanggal:'2026-12-28', votes:24 },
];

const DUMMY_ACTIVITIES = [
  { _id:'1', pesan:'Laporan Jalan Berlubang diperbarui ke Diproses', waktu:'5 menit lalu' },
  { _id:'2', pesan:'Laporan baru: Lampu Mati di Taman Kota',         waktu:'12 menit lalu' },
  { _id:'3', pesan:'Laporan Banjir Jl. Sudirman ditambahkan',        waktu:'1 jam lalu' },
  { _id:'4', pesan:'Laporan Sampah RT 05 selesai ditangani',         waktu:'2 jam lalu' },
  { _id:'5', pesan:'Admin memperbarui status laporan #023',          waktu:'3 jam lalu' },
];

const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
const INIT  = { status:'semua', trendPeriod:'bulanan', dariTanggal:'', sampaiTanggal:'' };

const AdminDashboard = () => {
  const [laporanData,    setLaporanData]    = useState([]);
  const [activities,     setActivities]     = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [filters,        setFilters]        = useState(INIT);
  const [appliedFilters, setAppliedFilters] = useState(INIT);

  useEffect(() => {
    setTimeout(() => {
      setLaporanData(DUMMY_LAPORAN);
      setActivities(DUMMY_ACTIVITIES);
      setLoading(false);
    }, 500);
  }, []);

  // ── FILTER — jalan saat klik Terapkan Filter ────────────────────────────
  const filteredData = useMemo(() => {
    return laporanData.filter(item => {
      const cocokStatus = appliedFilters.status === 'semua' || item.status === appliedFilters.status;
      const tgl         = new Date(item.tanggal);
      const cocokDari   = !appliedFilters.dariTanggal   || tgl >= new Date(appliedFilters.dariTanggal);
      const cocokSampai = !appliedFilters.sampaiTanggal || tgl <= new Date(appliedFilters.sampaiTanggal);
      return cocokStatus && cocokDari && cocokSampai;
    });
  }, [laporanData, appliedFilters]);

  // ── STATISTICS dari filteredData ────────────────────────────────────────
  const statistics = useMemo(() => {
    const byStatus   = {};
    const byCategory = {};
    filteredData.forEach(i => {
      byStatus[i.status]     = (byStatus[i.status]     || 0) + 1;
      byCategory[i.kategori] = (byCategory[i.kategori] || 0) + 1;
    });
    return {
      summary: {
        total:     filteredData.length,
        pending:   byStatus['Menunggu']  || 0,
        processed: byStatus['Diproses']  || 0,
        completed: byStatus['Selesai']   || 0,
        rejected:  byStatus['Ditolak']   || 0,
      },
      byStatus,
      byCategory,
    };
  }, [filteredData]);

  // ── TRENDS dari filteredData ────────────────────────────────────────────
  const trends = useMemo(() => {
    const map = {};
    filteredData.forEach(item => {
      const d   = new Date(item.tanggal);
      const key = appliedFilters.trendPeriod === 'harian'
        ? d.toISOString().slice(0, 10)
        : `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .sort(([a],[b]) => a.localeCompare(b))
      .map(([key, total]) => {
        if (appliedFilters.trendPeriod !== 'harian') {
          const bln = parseInt(key.split('-')[1], 10);
          return { label: BULAN[bln-1], total };
        }
        return { label: key, total };
      });
  }, [filteredData, appliedFilters.trendPeriod]);

  // ── PRIORITY dari filteredData ──────────────────────────────────────────
  const priorityReports = useMemo(() => {
    return [...filteredData]
      .sort((a, b) => b.votes - a.votes)
      .slice(0, 5);
  }, [filteredData]);

  // ── HANDLER ─────────────────────────────────────────────────────────────
  const handleFilterChange = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const terapkanFilter = () => setAppliedFilters({ ...filters });
  const resetFilter    = () => { setFilters(INIT); setAppliedFilters(INIT); };

  if (loading) return <div style={{ padding:40 }}>Memuat dashboard...</div>;

  return (
    <div className="admin-dashboard">

      {/* Header */}
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Statistik</h1>
          <p>Monitoring Laporan Fasilitas Umum Secara Real-Time</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-export">📥 Export Data</button>
        </div>
      </div>

      {/* Summary Cards */}
      <SummaryCards data={statistics} />

      {/* Filter Panel */}
      <FilterPanel
        filters={filters}
        onFilterChange={handleFilterChange}
        onTerapkan={terapkanFilter}
        onReset={resetFilter}
      />

      {/* Charts — pakai data yang sudah difilter */}
      <ChartSection statistics={statistics} trends={trends} />

      {/* Content Grid */}
      <div className="dashboard-grid">
        <div className="dashboard-section">
          <h2>🔴 Laporan Prioritas (Vote Tertinggi)</h2>
          <PriorityReports reports={priorityReports} />
        </div>
        <div className="dashboard-section">
          <h2>⚡ Aktivitas Terbaru</h2>
          <RecentActivities activities={activities} />
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;