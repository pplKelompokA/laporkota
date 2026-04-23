import React from "react";
import "../../styles/components/SummaryCards.css";

const SummaryCards = ({ data }) => {
    if (!data) return null;

    const cards = [
        {
            title: "Total Laporan",
            value: data.summary.total,
            icon: "📊",
            color: "primary",
            description: "Semua laporan yang masuk"
        },
        {
            title: "Menunggu Verifikasi",
            value: data.summary.pending,
            icon: "⏳",
            color: "warning",
            description: "Laporan belum diverifikasi"
        },
        {
            title: "Terverifikasi",
            value: data.summary.verified,
            icon: "✅",
            color: "success",
            description: "Laporan yang sudah verifikasi"
        },
        {
            title: "Sedang Diproses",
            value: data.summary.processed,
            icon: "⚙️",
            color: "info",
            description: "Laporan dalam proses"
        },
        {
            title: "Selesai",
            value: data.summary.completed,
            icon: "🎉",
            color: "secondary",
            description: "Laporan selesai diproses"
        },
        {
            title: "Ditolak",
            value: data.summary.rejected,
            icon: "❌",
            color: "danger",
            description: "Laporan ditolak"
        }
    ];

    return (
        <div className="summary-cards-container">
            <div className="summary-grid">
                {cards.map((card, index) => (
                    <div key={index} className={`summary-card card-${card.color}`}>
                        <div className="card-icon">{card.icon}</div>
                        <div className="card-content">
                            <h3 className="card-title">{card.title}</h3>
                            <p className="card-value">{card.value}</p>
                            <p className="card-description">{card.description}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* Quick Stats */}
            <div className="quick-stats">
                <div className="stat-item">
                    <span className="stat-label">Rata-rata Waktu Respons:</span>
                    <span className="stat-value">
                        {Math.round(data.avgResponseTime || 0)} jam
                    </span>
                </div>
                <div className="stat-item">
                    <span className="stat-label">Laporan Selesai:</span>
                    <span className="stat-value">
                        {data.completedReports}/{data.summary.total}
                    </span>
                </div>
                <div className="stat-item">
                    <span className="stat-label">Completion Rate:</span>
                    <span className="stat-value">
                        {Math.round((data.completedReports / (data.summary.total || 1)) * 100)}%
                    </span>
                </div>
            </div>
        </div>
    );
};

export default SummaryCards;
