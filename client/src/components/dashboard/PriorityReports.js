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
            "Menunggu": { label: "Menunggu", class: "badge-warning" },
            "Diproses": { label: "Diproses", class: "badge-processing" },
            "Selesai": { label: "Selesai", class: "badge-success" },
            "Ditolak": { label: "Ditolak", class: "badge-danger" }
        };
        return statusMap[status] || { label: status, class: "badge-default" };
    };

    return (
        <div className="priority-reports">
            <div className="reports-list">
                {reports.map((report, index) => {
                    const statusBadge = getStatusBadge(report.status);
                    return (
                        <div key={report._id} className="report-item">
                            <div className="report-rank">#{index + 1}</div>
                            <div className="report-content">
                                <h4 className="report-title">
                                    Laporan #{report._id}
                                    <span className="report-id">({report.kategori})</span>
                                </h4>
                                <div className="report-meta">
                                    <span className="category-badge">
                                        🏷️ {report.kategori}
                                    </span>
                                    <span className={`status-badge ${statusBadge.class}`}>
                                        {statusBadge.label}
                                    </span>
                                    <span className="date-info">
                                        📅 {report.tanggal}
                                    </span>
                                </div>
                            </div>
                            <div className="report-stats">
                                <div className="vote-count">
                                    <span className="vote-icon">👍</span>
                                    <span className="vote-number">{report.votes || 0}</span>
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
