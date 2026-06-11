import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useLaporan } from "../hooks/useAPI";
import ReportTable from "../components/ReportTable";
import ReportDetail from "../components/ReportDetail";
import "../styles/Dashboard.css";

const DUMMY_ACTIVITIES = [
  { _id:'1', pesan:'Laporan Jalan Berlubang diperbarui ke Diproses', waktu:'5 menit lalu', icon:'🔄' },
  { _id:'2', pesan:'Laporan baru: Lampu Mati di Taman Kota',         waktu:'12 menit lalu', icon:'🆕' },
  { _id:'3', pesan:'Laporan Banjir Jl. Sudirman ditambahkan',        waktu:'1 jam lalu',    icon:'➕' },
  { _id:'4', pesan:'Laporan Sampah RT 05 selesai ditangani',         waktu:'2 jam lalu',    icon:'✅' },
  { _id:'5', pesan:'Admin memperbarui status laporan #023',          waktu:'3 jam lalu',    icon:'✏️' },
];

const Dashboard = () => {
    const navigate = useNavigate();
    const [selectedReportId, setSelectedReportId] = useState(null);
    const [showDetail, setShowDetail]             = useState(false);
    const [refreshKey, setRefreshKey]             = useState(0);
    const [votes, setVotes]                       = useState({});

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

    // Hanya status Diproses
    const priorityReports = laporanData
        .filter(i => i.status_laporan === "Diproses")
        .slice(0, 5);

    const handleViewDetail = (reportId) => {
        setSelectedReportId(reportId);
        setShowDetail(true);
    };

    const handleVote = (id) => {
        setVotes(prev => ({
            ...prev,
            [id]: (prev[id] || 0) + 1
        }));
    };

    return (
        <div className="dashboard">

            <div className="dashboard-header">
                <div>
                    <h1>Dashboard Admin</h1>
                    <p>Monitoring laporan terbaru, verifikasi status, dan tindak lanjut laporan masyarakat.</p>
                </div>
            </div>

            <div className="dashboard-summary-grid">
                <div className="dashboard-summary-card blue">
                    <span className="summary-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line></svg>
                    </span>
                    <p>TOTAL LAPORAN</p>
                    <h2>{total}</h2>
                    <small>Semua laporan masuk</small>
                </div>
                <div className="dashboard-summary-card orange">
                    <span className="summary-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
                    </span>
                    <p>MENUNGGU</p>
                    <h2>{menunggu}</h2>
                    <small>Menunggu verifikasi</small>
                </div>
                <div className="dashboard-summary-card green">
                    <span className="summary-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    </span>
                    <p>VALID</p>
                    <h2>{valid}</h2>
                    <small>Laporan valid</small>
                </div>
                <div className="dashboard-summary-card red">
                    <span className="summary-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#ef4444" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="15" y1="9" x2="9" y2="15"></line><line x1="9" y1="9" x2="15" y2="15"></line></svg>
                    </span>
                    <p>INVALID</p>
                    <h2>{invalid}</h2>
                    <small>Laporan tidak valid</small>
                </div>
                <div className="dashboard-summary-card purple">
                    <span className="summary-icon">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#8b5cf6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                    </span>
                    <p>SELESAI</p>
                    <h2>{selesai}</h2>
                    <small>Laporan selesai</small>
                </div>
            </div>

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

            <div className="dashboard-bottom-grid">

                <div className="dashboard-section">
                    <h2>🔴 Laporan Prioritas</h2>
                    <p className="section-sub">Laporan yang sedang diproses dan perlu ditindaklanjuti</p>
                    {priorityReports.length === 0 ? (
                        <p className="empty-text">Tidak ada laporan yang sedang diproses.</p>
                    ) : (
                        <div className="priority-list">
                            {priorityReports.map((item, index) => (
                                <div key={item.id_laporan} className="priority-item">
                                    <span className="priority-rank">#{index + 1}</span>
                                    <div className="priority-info">
                                        <p className="priority-title">{item.judul}</p>
                                        <span className="priority-kategori">{item.kategori}</span>
                                    </div>
                                    <span className="priority-status status-diproses">
                                        Diproses
                                    </span>
                                    <div className="priority-vote">
                                        <button
                                            className="btn-vote"
                                            onClick={() => handleVote(item.id_laporan)}
                                        >
                                            👍
                                        </button>
                                        <span className="vote-count">
                                            {(votes[item.id_laporan] || 0) + (item.vote ?? 0)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="dashboard-section activity-section">
                    <div className="activity-header">
                        <div>
                            <h2>⚡ Aktivitas Terbaru</h2>
                            <p className="section-sub">Log aktivitas sistem terkini</p>
                        </div>
                        <span className="activity-live-badge">● LIVE</span>
                    </div>
                    <div className="activity-list">
                        {DUMMY_ACTIVITIES.map((act, idx) => (
                            <div key={act._id} className={`activity-item-card ${idx === 0 ? 'activity-item-latest' : ''}`}>
                                <div className="activity-icon-wrap">{act.icon}</div>
                                <div className="activity-info">
                                    <p className="activity-pesan">{act.pesan}</p>
                                    <span className="activity-waktu">🕐 {act.waktu}</span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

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