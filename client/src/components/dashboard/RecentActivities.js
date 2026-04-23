import React from "react";
import "../../styles/components/RecentActivities.css";

const RecentActivities = ({ activities }) => {
    if (!activities || activities.length === 0) {
        return (
            <div className="empty-state">
                <p>📭 Belum ada aktivitas terbaru</p>
            </div>
        );
    }

    const getActivityIcon = (type) => {
        const iconMap = {
            laporan_baru: "📝",
            status_change: "🔄",
            komentar_baru: "💬"
        };
        return iconMap[type] || "📌";
    };

    const getActivityLabel = (type) => {
        const labelMap = {
            laporan_baru: "Laporan Baru",
            status_change: "Perubahan Status",
            komentar_baru: "Komentar Baru"
        };
        return labelMap[type] || "Aktivitas";
    };

    const formatTime = (timestamp) => {
        if (!timestamp) return "-";
        const date = new Date(timestamp);
        const now = new Date();
        const diff = Math.floor((now - date) / 1000); // seconds

        if (diff < 60) return "Baru saja";
        if (diff < 3600) return `${Math.floor(diff / 60)} menit lalu`;
        if (diff < 86400) return `${Math.floor(diff / 3600)} jam lalu`;
        if (diff < 604800) return `${Math.floor(diff / 86400)} hari lalu`;

        return date.toLocaleDateString("id-ID");
    };

    return (
        <div className="recent-activities">
            <div className="activities-list">
                {activities.map((activity, index) => (
                    <div key={`${activity.activity_type}-${index}`} className="activity-item">
                        <div className="activity-icon">
                            {getActivityIcon(activity.activity_type)}
                        </div>
                        <div className="activity-content">
                            <div className="activity-header">
                                <span className="activity-type">
                                    {getActivityLabel(activity.activity_type)}
                                </span>
                                <span className="activity-time">
                                    {formatTime(activity.timestamp)}
                                </span>
                            </div>
                            <p className="activity-title">{activity.title}</p>
                            <p className="activity-description">{activity.description}</p>
                            {activity.new_status && (
                                <span className="activity-badge">
                                    Status: {activity.new_status}
                                </span>
                            )}
                            {activity.user_name && (
                                <span className="activity-user">
                                    Oleh: {activity.user_name}
                                </span>
                            )}
                            {activity.category && (
                                <span className="activity-category">
                                    Kategori: {activity.category}
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RecentActivities;
