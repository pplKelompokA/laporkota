<<<<<<< HEAD
import React, { useEffect, useState } from "react";
import axios from "axios";

const Dashboard = () => {
  const [data, setData] = useState({
    users: 0,
    reports: 0,
    status: []
  });

  useEffect(() => {
    axios.get("http://localhost:5000/api/dashboard/stats")
      .then(res => {
        setData(res.data);
      })
      .catch(err => console.error(err));
  }, []);

  return (
    <div>
      <h1>Dashboard Admin</h1>

      <h3>Total User: {data.users}</h3>
      <h3>Total Laporan: {data.reports}</h3>

      <h3>Status Laporan:</h3>
      <ul>
        {data.status.map((item, index) => (
          <li key={index}>
            {item.status} : {item.jumlah}
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Dashboard;
=======
import React, { useState, useCallback } from "react";
import { useLaporan, useDashboardStatistics } from "../hooks/useAPI";
import StatisticCard from "../components/StatisticCard";
import SearchFilter from "../components/SearchFilter";
import ReportTable from "../components/ReportTable";
import ReportDetail from "../components/ReportDetail";
import StatusUpdateModal from "../components/StatusUpdateModal";
import { StatusChart, CategoryChart } from "../components/Charts";
import "../styles/Dashboard.css";

const Dashboard = () => {
    const [filters, setFilters] = useState({ status: "", kategori: "", search: "", limit: 10, offset: 0 });
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [showDetail, setShowDetail] = useState(false);
    const [showStatusModal, setShowStatusModal] = useState(false);
    const [updateReportId, setUpdateReportId] = useState(null);
    const [updateReportStatus, setUpdateReportStatus] = useState(null);

    const { data: statistics } = useDashboardStatistics();
    const { data: laporanData, loading: laporanLoading } = useLaporan(filters);

    const handleFilter = useCallback((newFilters) => {
        setFilters((prev) => ({ ...prev, ...newFilters, offset: 0 }));
    }, []);

    const handleSearch = useCallback((searchTerm) => {
        setFilters((prev) => ({ ...prev, search: searchTerm, offset: 0 }));
    }, []);

    const handleViewDetail = (reportId) => {
        setSelectedReportId(reportId);
        setShowDetail(true);
    };

    const handleStatusUpdate = (reportId) => {
        const report = laporanData.find((r) => r.id_laporan === reportId);
        if (report) {
            setUpdateReportId(reportId);
            setUpdateReportStatus(report.status_laporan);
            setShowStatusModal(true);
        }
    };

    const handleStatusUpdateSuccess = () => {
        // Refresh data
        window.location.reload();
    };

    return (
        <div className="dashboard">
            {/* Header */}
            <div className="dashboard-header">
                <h1>Dashboard Admin</h1>
                <p>Pantau laporan masyarakat secara real-time</p>
            </div>

            {/* Statistics Cards */}
            {statistics && (
                <div className="statistics-grid">
                    <StatisticCard
                        title="Total Laporan"
                        value={statistics.totalLaporan}
                        icon="📊"
                        color="primary"
                    />
                    <StatisticCard
                        title="Menunggu Verifikasi"
                        value={statistics.byStatus.menunggu || 0}
                        icon="⏳"
                        color="warning"
                    />
                    <StatisticCard
                        title="Sedang Diproses"
                        value={statistics.byStatus.diproses || 0}
                        icon="⚙️"
                        color="info"
                    />
                    <StatisticCard
                        title="Selesai"
                        value={statistics.byStatus.selesai || 0}
                        icon="✅"
                        color="secondary"
                    />
                </div>
            )}

            {/* Charts */}
            {statistics && (
                <div className="charts-grid">
                    <StatusChart data={statistics.byStatus} />
                    <CategoryChart data={statistics.byCategory} />
                </div>
            )}

            {/* Search & Filter */}
            <SearchFilter onFilter={handleFilter} onSearch={handleSearch} />

            {/* Reports Table */}
            <div className="reports-section">
                <h2>Laporan Terbaru</h2>
                <ReportTable
                    data={laporanData}
                    loading={laporanLoading}
                    onStatusUpdate={handleStatusUpdate}
                    onViewDetail={handleViewDetail}
                />
            </div>

            {/* Modals */}
            <ReportDetail
                reportId={selectedReportId}
                isOpen={showDetail}
                onClose={() => setShowDetail(false)}
            />

            <StatusUpdateModal
                reportId={updateReportId}
                currentStatus={updateReportStatus}
                isOpen={showStatusModal}
                onClose={() => setShowStatusModal(false)}
                onSuccess={handleStatusUpdateSuccess}
            />
        </div>
    );
};

export default Dashboard;
>>>>>>> 035fc99 (PROJ-77 Sebagai admin, saya ingin melihat dashboard statistik sehingga dapat melakukan monitoring.)
