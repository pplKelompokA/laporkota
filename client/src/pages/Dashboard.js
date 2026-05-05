import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLaporan } from "../hooks/useAPI";
import ReportTable from "../components/ReportTable";
import ReportDetail from "../components/ReportDetail";
import "../styles/Dashboard.css";

const Dashboard = () => {
    const navigate = useNavigate();
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [showDetail, setShowDetail] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const { data: laporanData = [], loading: laporanLoading } = useLaporan({
        limit: 10,
        offset: 0,
        refreshKey
    });

    const total    = laporanData.length;
    const menunggu = laporanData.filter((i) => i.status_laporan === "Menunggu").length;
    const valid    = laporanData.filter((i) => i.status_laporan === "Valid").length;
    const invalid  = laporanData.filter((i) => i.status_laporan === "Invalid").length;
    const selesai  = laporanData.filter((i) => i.status_laporan === "Selesai").length;

    const handleViewDetail = (reportId) => {
        setSelectedReportId(reportId);
        setShowDetail(true);
    };

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Dashboard Admin</h1>
                    <p>Monitoring laporan terbaru, verifikasi status, dan tindak lanjut laporan masyarakat.</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="dashboard-summary-grid">
                <div className="dashboard-summary-card blue">
                    <span className="summary-icon">📊</span>
                    <p>TOTAL LAPORAN</p>
                    <h2>{total}</h2>
                    <small>Semua laporan masuk</small>
                </div>
                <div className="dashboard-summary-card orange">
                    <span className="summary-icon">⏳</span>
                    <p>MENUNGGU</p>
                    <h2>{menunggu}</h2>
                    <small>Menunggu verifikasi</small>
                </div>
                <div className="dashboard-summary-card green">
                    <span className="summary-icon">✅</span>
                    <p>VALID</p>
                    <h2>{valid}</h2>
                    <small>Laporan valid</small>
                </div>
                <div className="dashboard-summary-card red">
                    <span className="summary-icon">❌</span>
                    <p>INVALID</p>
                    <h2>{invalid}</h2>
                    <small>Laporan tidak valid</small>
                </div>
                <div className="dashboard-summary-card purple">
                    <span className="summary-icon">🎉</span>
                    <p>SELESAI</p>
                    <h2>{selesai}</h2>
                    <small>Laporan selesai</small>
                </div>
            </div>

            {/* Shortcut ke Panel Verifikasi */}
            <div className="dashboard-shortcut">
                <div className="shortcut-card" onClick={() => navigate("/manajemen-laporan")}>
                    <span className="shortcut-icon">📋</span>
                    <div className="shortcut-text">
                        <h3>Panel Verifikasi Laporan</h3>
                        <p>{menunggu > 0 ? `${menunggu} laporan menunggu verifikasi` : "Semua laporan sudah diverifikasi"}</p>
                    </div>
                    <span className="shortcut-arrow">→</span>
                </div>
            </div>

            {/* Laporan Terbaru */}
            <div className="reports-section">
                <div className="section-title">
                    <div>
                        <h2>Laporan Terbaru</h2>
                        <p>Daftar laporan terbaru yang masuk ke sistem.</p>
                    </div>
                </div>
                <ReportTable
                    data={laporanData}
                    loading={laporanLoading}
                    onViewDetail={handleViewDetail}
                />
            </div>

            <ReportDetail
                reportId={selectedReportId}
                isOpen={showDetail}
                onClose={() => setShowDetail(false)}
            />
        </div>
    );
};

export default Dashboard;