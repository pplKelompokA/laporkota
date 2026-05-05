import React, { useState } from "react";
import { useLaporan } from "../hooks/useAPI";
import { laporanAPI } from "../services/laporanService";
import ReportTable from "../components/ReportTable";
import ReportDetail from "../components/ReportDetail";
import "../styles/Dashboard.css";

const Dashboard = () => {
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [showDetail, setShowDetail] = useState(false);
    const [refreshKey, setRefreshKey] = useState(0);

    const { data: laporanData = [], loading: laporanLoading } = useLaporan({
        limit: 10,
        offset: 0,
        refreshKey
    });

    const total = laporanData.length;
    const menunggu = laporanData.filter((i) => i.status_laporan === "Menunggu").length;
    const valid = laporanData.filter((i) => i.status_laporan === "Valid").length;
    const invalid = laporanData.filter((i) => i.status_laporan === "Invalid").length;
    const diproses = laporanData.filter((i) => i.status_laporan === "Diproses").length;
    const selesai = laporanData.filter((i) => i.status_laporan === "Selesai").length;

    const antreanVerifikasi = laporanData.filter(
        (item) => item.status_laporan === "Menunggu"
    );

    const handleViewDetail = (reportId) => {
        setSelectedReportId(reportId);
        setShowDetail(true);
    };

    const handleVerifikasi = async (reportId, statusBaru) => {
        try {
            await laporanAPI.updateStatus(reportId, statusBaru);
            alert(`Laporan berhasil ditandai ${statusBaru}`);
            setRefreshKey((prev) => prev + 1);
            window.location.reload();
        } catch (err) {
            console.error(err);
            alert("Gagal mengubah status laporan");
        }
    };

    return (
        <div className="dashboard">
            <div className="dashboard-header">
                <div>
                    <h1>Dashboard Admin</h1>
                    <p>
                        Monitoring laporan terbaru, verifikasi status, dan tindak lanjut laporan masyarakat.
                    </p>
                </div>
            </div>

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

            <div className="management-panel">
                <div className="section-title">
                    <div>
                        <h2>Panel Manajemen Laporan</h2>
                        <p>Verifikasi antrean laporan yang masuk dengan menandai Valid atau Invalid.</p>
                    </div>
                </div>

                {antreanVerifikasi.length > 0 ? (
                    <div className="management-list">
                        {antreanVerifikasi.map((item) => (
                            <div className="management-item" key={item.id_laporan}>
                                <div>
                                    <h3>{item.judul}</h3>
                                    <p>
                                        Kategori: <b>{item.kategori}</b> • Tanggal:{" "}
                                        {new Date(item.tanggal).toLocaleDateString("id-ID")}
                                    </p>
                                </div>

                                <div className="management-actions">
                                    <button
                                        className="btn-valid"
                                        onClick={() => handleVerifikasi(item.id_laporan, "Valid")}
                                    >
                                        Tandai Valid
                                    </button>

                                    <button
                                        className="btn-invalid"
                                        onClick={() => handleVerifikasi(item.id_laporan, "Invalid")}
                                    >
                                        Tandai Invalid
                                    </button>

                                    <button
                                        className="btn-detail"
                                        onClick={() => handleViewDetail(item.id_laporan)}
                                    >
                                        Detail
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="empty-management">
                        Tidak ada laporan yang menunggu verifikasi.
                    </div>
                )}
            </div>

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
                    onStatusUpdate={(id) => handleVerifikasi(id, "Valid")}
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