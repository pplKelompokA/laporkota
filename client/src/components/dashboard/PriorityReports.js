import React from "react";
import "../../styles/components/PriorityReports.css";

const PriorityReports = ({ reports }) => {
    if (!reports || reports.length === 0) {
        return (
            <div className="empty-state">
                <p>📭 Belum ada laporan prioritas</p>
            </div>
        );
    }

    const getStatusBadge = (status) => {
        const statusMap = {
            menunggu: { label: "Menunggu", class: "badge-warning" },
            diverifikasi: { label: "Diverifikasi", class: "badge-info" },
            diproses: { label: "Diproses", class: "badge-processing" },
            selesai: { label: "Selesai", class: "badge-success" },
            ditolak: { label: "Ditolak", class: "badge-danger" }
        };
        return statusMap[status] || { label: status, class: "badge-default" };
    };

    return (
        <div className="priority-reports">
            <div className="reports-list">
                {reports.map((report, index) => {
                    const statusBadge = getStatusBadge(report.status_laporan);
                    return (
                        <div key={report.id_laporan} className="report-item">
                            <div className="report-rank">#{index + 1}</div>
                            <div className="report-content">
                                <h4 className="report-title">
                                    {report.judul_laporan}
                                    <span className="report-id">{report.id_laporan}</span>
                                </h4>
                                <div className="report-meta">
                                    <span className="category-badge">
                                        🏷️ {report.nama_kategori}
                                    </span>
                                    <span className={`status-badge ${statusBadge.class}`}>
                                        {statusBadge.label}
                                    </span>
                                    <span className="date-info">
                                        📅 {report.days_old === 0 ? "Hari ini" : `${report.days_old} hari lalu`}
                                    </span>
                                </div>
                            </div>
                            <div className="report-stats">
                                <div className="vote-count">
                                    <span className="vote-icon">👍</span>
                                    <span className="vote-number">{report.vote_count}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default PriorityReports;
