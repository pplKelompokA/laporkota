import React, { useState, useEffect, useCallback, useMemo } from "react";
import "../styles/AdminDashboard.css";
import SummaryCards from "../components/dashboard/SummaryCards";
import ChartSection from "../components/dashboard/ChartSection";
import FilterPanel from "../components/dashboard/FilterPanel";

const BULAN = ['Jan','Feb','Mar','Apr','Mei','Jun','Jul','Ags','Sep','Okt','Nov','Des'];
const INIT  = { status:'semua', trendPeriod:'bulanan', dariTanggal:'', sampaiTanggal:'' };

const AdminDashboard = () => {
  const [laporanData,    setLaporanData]    = useState([]);
  const [loading,        setLoading]        = useState(true);
  const [filters,        setFilters]        = useState(INIT);
  const [appliedFilters, setAppliedFilters] = useState(INIT);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:5000/api/laporan");
        const json = await res.json();
        const data = Array.isArray(json.data) ? json.data : (Array.isArray(json) ? json : []);

        const mapped = data.map(item => ({
          _id:      String(item.id_laporan),
          status:   item.status_laporan,
          kategori: item.kategori,
          tanggal:  item.tanggal,
          votes:    0
        }));

        setLaporanData(mapped);
      } catch (err) {
        console.error("Gagal fetch data:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const filteredData = useMemo(() => {
    return laporanData.filter(item => {
      const cocokStatus = appliedFilters.status === 'semua' || 
        (item.status || '').toLowerCase() === (appliedFilters.status || '').toLowerCase();
      const tgl         = new Date(item.tanggal);
      const cocokDari   = !appliedFilters.dariTanggal   || tgl >= new Date(appliedFilters.dariTanggal);
      const cocokSampai = !appliedFilters.sampaiTanggal || tgl <= new Date(appliedFilters.sampaiTanggal);
      return cocokStatus && cocokDari && cocokSampai;
    });
  }, [laporanData, appliedFilters]);

  const statistics = useMemo(() => {
    const byStatus   = {};
    const byCategory = {};
    filteredData.forEach(i => {
      const statusKey = (i.status || "").toLowerCase();
      byStatus[statusKey]     = (byStatus[statusKey]     || 0) + 1;
      byCategory[i.kategori] = (byCategory[i.kategori] || 0) + 1;
    });
    return {
      summary: {
        total:     filteredData.length,
        pending:   byStatus['menunggu'] || 0,
        valid:     byStatus['valid']    || 0,
        invalid:   byStatus['invalid']  || 0,
        completed: byStatus['selesai']  || 0,
      },
      byStatus,
      byCategory,
    };
  }, [filteredData]);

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

  const handleFilterChange = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const terapkanFilter = () => setAppliedFilters({ ...filters });
  const resetFilter    = () => { setFilters(INIT); setAppliedFilters(INIT); };

  if (loading) return <div style={{ padding:40 }}>Memuat dashboard...</div>;

  return (
    <div className="admin-dashboard">

      <div className="dashboard-header">
        <div className="header-content">
          <h1>Statistik</h1>
          <p>Monitoring Laporan Fasilitas Umum Secara Real-Time</p>
        </div>
        <div className="header-actions">
          <button className="btn btn-export">📥 Export Data</button>
        </div>
      </div>

      <SummaryCards data={statistics} />

      <FilterPanel
        filters={filters}
        onFilterChange={handleFilterChange}
        onTerapkan={terapkanFilter}
        onReset={resetFilter}
      />

      <ChartSection statistics={statistics} trends={trends} />

    </div>
  );
};

export default AdminDashboard;