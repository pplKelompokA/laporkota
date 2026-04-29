import React, { useMemo } from "react";
import { Bar, Pie, Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from "chart.js";
import "../../styles/components/ChartSection.css";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const ChartSection = ({ statistics, trends }) => {
  const BULAN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des'];

  // Chart data untuk Pie (Status)
  const statusChart = useMemo(() => {
    if (!statistics || !statistics.byStatus) return { labels: [], datasets: [] };
    const labels = Object.keys(statistics.byStatus || {});
    const data = Object.values(statistics.byStatus || {});
    const colors = {
      'Menunggu': '#3b82f6',
      'Diproses': '#f59e0b',
      'Selesai': '#10b981',
      'Ditolak': '#ef4444'
    };

    return {
      labels,
      datasets: [{
        data,
        backgroundColor: labels.map(l => colors[l] || '#94a3b8'),
        borderColor: '#fff',
        borderWidth: 2,
      }],
    };
  }, [statistics]);

  // Chart data untuk Bar (Kategori)
  const categoryChart = useMemo(() => {
    if (!statistics || !statistics.byCategory) return { labels: [], datasets: [] };
    const labels = Object.keys(statistics.byCategory || {});
    const data = Object.values(statistics.byCategory || {});

    return {
      labels,
      datasets: [{
        label: 'Jumlah Laporan',
        data,
        backgroundColor: ['#6366f1', '#8b5cf6', '#ec4899', '#f43f5e', '#f97316', '#14b8a6'],
        borderColor: '#e2e8f0',
        borderWidth: 1,
      }],
    };
  }, [statistics]);

  // Chart data untuk Line (Tren)
  const trendChart = useMemo(() => {
    if (!trends || trends.length === 0) return { labels: [], datasets: [] };

    return {
      labels: trends.map(t => t.label || t.period),
      datasets: [{
        label: 'Total Laporan',
        data: trends.map(t => t.total),
        borderColor: '#10b981',
        backgroundColor: 'rgba(16, 185, 129, 0.1)',
        fill: true,
        tension: 0.4,
        pointRadius: 5,
        pointBackgroundColor: '#10b981',
      }],
    };
  }, [trends]);

  if (!statistics || !trends) return null;

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
      legend: {
        position: 'bottom',
      },
    },
  };

  return (
    <div className="chart-section">
      <div className="chart-grid">
        {/* Pie Chart - Status Distribution */}
        <div className="chart-container">
          <h4>📊 Distribusi Laporan Berdasarkan Status</h4>
          {Object.keys(statistics.byStatus || {}).length > 0 ? (
            <div style={{ maxWidth: 300, margin: '0 auto' }}>
              <Pie data={statusChart} options={chartOptions} />
            </div>
          ) : (
            <p style={{ textAlign: 'center', color: '#94a3b8', padding: 40 }}>Tidak ada data</p>
          )}
        </div>

        {/* Bar Chart - Category Comparison */}
        <div className="chart-container">
          <h4>📁 Perbandingan Laporan Berdasarkan Kategori</h4>
          {Object.keys(statistics.byCategory || {}).length > 0 ? (
            <Bar data={categoryChart} options={chartOptions} />
          ) : (
            <p style={{ textAlign: 'center', color: '#94a3b8', padding: 40 }}>Tidak ada data</p>
          )}
        </div>
      </div>

      {/* Line Chart - Time Trend */}
      <div className="chart-container chart-full">
        <h4>📈 Tren Laporan Berdasarkan Waktu</h4>
        {trends && trends.length > 0 ? (
          <Line data={trendChart} options={chartOptions} />
        ) : (
          <p style={{ textAlign: 'center', color: '#94a3b8', padding: 40 }}>Tidak ada data</p>
        )}
      </div>
    </div>
  );
};

export default ChartSection;
