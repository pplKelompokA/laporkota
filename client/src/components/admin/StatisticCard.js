import React from "react";
import '../../styles/StatisticCard.css';

const StatisticCard = ({ title, value, icon, trend, color = "primary" }) => {
    return (
        <div className={`statistic-card stat-${color}`}>
            <div className="stat-header">
                <h3 className="stat-title">{title}</h3>
                <span className="stat-icon">{icon}</span>
            </div>
            <div className="stat-value">{value}</div>
            {trend && (
                <div className={`stat-trend ${trend.direction}`}>
                    <span>{trend.direction === "up" ? "↑" : "↓"}</span>
                    <span>{trend.value}% {trend.label}</span>
                </div>
            )}
        </div>
    );
};

export default StatisticCard;
