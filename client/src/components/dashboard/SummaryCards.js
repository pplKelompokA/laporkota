import React from "react";
import "../../styles/components/SummaryCards.css";

const SummaryCards = ({ data }) => {
    if (!data || !data.summary) return null;

    const cards = [
        {
            title: "Total Laporan",
            value: data.summary.total,
            icon: "📊",
            color: "primary",
            description: "Semua laporan yang masuk"
        },
        {
            title: "Menunggu",
            value: data.summary.pending,
            icon: "⏳",
            color: "warning",
            description: "Menunggu verifikasi"
        },
        {
            title: "Valid",
            value: data.summary.valid,
            icon: "✅",
            color: "success",
            description: "Laporan valid"
        },
        {
            title: "Invalid",
            value: data.summary.invalid,
            icon: "❌",
            color: "danger",
            description: "Laporan tidak valid"
        },
        {
            title: "Selesai",
            value: data.summary.completed,
            icon: "🎉",
            color: "secondary",
            description: "Laporan selesai diproses"
        }
    ];

    const completionRate = data.summary.total > 0
        ? Math.round((data.summary.completed / data.summary.total) * 100)
        : 0;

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

            <div className="quick-stats">
                <div className="stat-item">
                    <span className="stat-label">Completion Rate:</span>
                    <span className="stat-value">{completionRate}%</span>
                </div>
                <div className="stat-item">
                    <span className="stat-label">Laporan Selesai:</span>
                    <span className="stat-value">{data.summary.completed}/{data.summary.total}</span>
                </div>
            </div>
        </div>
    );
};

export default SummaryCards;