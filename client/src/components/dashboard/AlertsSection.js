import React from "react";
import "../../styles/components/AlertsSection.css";

const AlertsSection = ({ alerts }) => {
    if (!alerts || alerts.length === 0) {
        return null;
    }

    const getAlertIcon = (level) => {
        const iconMap = {
            overdue: "🚨",
            high_priority: "⚠️",
            pending: "⏳",
            normal: "ℹ️"
        };
        return iconMap[level] || "📌";
    };

    const getAlertColor = (level) => {
        const colorMap = {
            overdue: "alert-danger",
            high_priority: "alert-warning",
            pending: "alert-info",
            normal: "alert-default"
        };
        return colorMap[level] || "alert-default";
    };

    // Group alerts by level
    const alertsByLevel = {
        overdue: alerts.filter(a => a.alert_level === "overdue"),
        high_priority: alerts.filter(a => a.alert_level === "high_priority"),
        pending: alerts.filter(a => a.alert_level === "pending")
    };

    const hasAlerts = Object.values(alertsByLevel).some(arr => arr.length > 0);

    if (!hasAlerts) return null;

    return (
        <div className="alerts-section">
            <h2>🔔 Alert & Notifikasi Penting</h2>

            <div className="alerts-container">
                {/* Overdue Alerts */}
                {alertsByLevel.overdue.length > 0 && (
                    <div className="alert-group">
                        <h3>🚨 Laporan Overdue (> 7 hari belum diproses)</h3>
                        <div className="alerts-list">
                            {alertsByLevel.overdue.map((alert) => (
                                <div
                                    key={alert.id_laporan}
                                    className={`alert-item ${getAlertColor("overdue")}`}
                                >
                                    <div className="alert-icon">🚨</div>
                                    <div className="alert-details">
                                        <h4>{alert.judul_laporan}</h4>
                                        <p>
                                            Kategori: {alert.nama_kategori} | Status: {alert.status_laporan}
                                        </p>
                                        <p className="alert-metric">
                                            Tertunda: <strong>{alert.days_pending} hari</strong> | Vote: {alert.vote_count}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* High Priority Alerts */}
                {alertsByLevel.high_priority.length > 0 && (
                    <div className="alert-group">
                        <h3>⚠️ Laporan Prioritas Tinggi (Vote > 10)</h3>
                        <div className="alerts-list">
                            {alertsByLevel.high_priority.map((alert) => (
                                <div
                                    key={alert.id_laporan}
                                    className={`alert-item ${getAlertColor("high_priority")}`}
                                >
                                    <div className="alert-icon">⚠️</div>
                                    <div className="alert-details">
                                        <h4>{alert.judul_laporan}</h4>
                                        <p>
                                            Kategori: {alert.nama_kategori} | Status: {alert.status_laporan}
                                        </p>
                                        <p className="alert-metric">
                                            Vote: <strong>{alert.vote_count}</strong> | Tertunda: {alert.days_pending} hari
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Pending Alerts */}
                {alertsByLevel.pending.length > 0 && (
                    <div className="alert-group">
                        <h3>⏳ Laporan Menunggu Verifikasi</h3>
                        <div className="alerts-list">
                            {alertsByLevel.pending.slice(0, 5).map((alert) => (
                                <div
                                    key={alert.id_laporan}
                                    className={`alert-item ${getAlertColor("pending")}`}
                                >
                                    <div className="alert-icon">⏳</div>
                                    <div className="alert-details">
                                        <h4>{alert.judul_laporan}</h4>
                                        <p>
                                            Kategori: {alert.nama_kategori} | Vote: {alert.vote_count}
                                        </p>
                                        <p className="alert-metric">
                                            Tertunda: {alert.days_pending} hari
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default AlertsSection;
