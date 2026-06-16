import React from "react";
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
} from "chart.js";
import { Line, Bar, Doughnut } from "react-chartjs-2";
import '../../styles/Charts.css';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend
);

const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    plugins: {
        legend: {
            position: "bottom"
        }
    }
};

export const StatusChart = ({ data }) => {
    const chartData = {
        labels: Object.keys(data || {}),
        datasets: [
            {
                label: "Jumlah Laporan",
                data: Object.values(data || {}),
                backgroundColor: [
                    "#FFA500",
                    "#3B82F6",
                    "#10B981",
                    "#EF4444"
                ],
                borderColor: "#fff",
                borderWidth: 2
            }
        ]
    };

    return (
        <div className="chart-container">
            <h3>Laporan Berdasarkan Status</h3>
            <Doughnut data={chartData} options={chartOptions} />
        </div>
    );
};

export const CategoryChart = ({ data }) => {
    const chartData = {
        labels: Object.keys(data || {}),
        datasets: [
            {
                label: "Jumlah Laporan",
                data: Object.values(data || {}),
                backgroundColor: [
                    "#2563EB",
                    "#7C3AED",
                    "#DC2626",
                    "#EA580C",
                    "#059669"
                ],
                borderRadius: 5
            }
        ]
    };

    return (
        <div className="chart-container">
            <h3>Laporan Berdasarkan Kategori</h3>
            <Bar data={chartData} options={chartOptions} />
        </div>
    );
};

export const TrendChart = ({ data, title = "Trend Laporan" }) => {
    const chartData = {
        labels: data.labels || [],
        datasets: [
            {
                label: "Total Laporan",
                data: data.values || [],
                borderColor: "#2563EB",
                backgroundColor: "rgba(37, 99, 235, 0.1)",
                borderWidth: 2,
                tension: 0.4,
                fill: true,
                pointBackgroundColor: "#2563EB",
                pointBorderColor: "#fff",
                pointBorderWidth: 2,
                pointRadius: 4
            }
        ]
    };

    return (
        <div className="chart-container">
            <h3>{title}</h3>
            <Line data={chartData} options={chartOptions} />
        </div>
    );
};

export default {
    StatusChart,
    CategoryChart,
    TrendChart
};
