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

    const getActivityIcon = (pesan) => {
        if (pesan.includes('diperbarui') || pesan.includes('status')) return "🔄";
        if (pesan.includes('baru')) return "📝";
        if (pesan.includes('ditambahkan')) return "➕";
        if (pesan.includes('selesai')) return "✅";
        return "📌";
    };

    const formatTime = (waktu) => {
        // Expecting format like "5 menit lalu", "1 jam lalu", etc.
        return waktu;
    };

    return (
        <div className="recent-activities">
            <div className="activities-list">
                {activities.map((activity, index) => (
                    <div key={activity._id} className="activity-item">
                        <div className="activity-icon">
                            {getActivityIcon(activity.pesan)}
                        </div>
                        <div className="activity-content">
                            <div className="activity-header">
                                <span className="activity-type">
                                    Aktivitas
                                </span>
                                <span className="activity-time">
                                    {formatTime(activity.waktu)}
                                </span>
                            </div>
                            <p className="activity-title">{activity.pesan}</p>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RecentActivities;
