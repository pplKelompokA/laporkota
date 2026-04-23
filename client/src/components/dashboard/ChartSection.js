import React from "react";
import { Pie, Line, Bar } from "react-chartjs-2";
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
import "../../styles/components/ChartSection.css";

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

const ChartSection = ({ statistics, trends }) => {
    // Status distribution data (Pie chart)
    const statusChartData = {
        labels: Object.keys(statistics.byStatus || {}),
        datasets: [
            {
                label: "Laporan per Status",
                data: Object.values(statistics.byStatus || {}),
                backgroundColor: [
                    "#FF6384",
                    "#36A2EB",
                    "#FFCE56",
                    "#4BC0C0",
                    "#9966FF",
                    "#FF9F40"
                ],
                borderColor: [
                    "#FF6384",
                    "#36A2EB",
                    "#FFCE56",
                    "#4BC0C0",
                    "#9966FF",
                    "#FF9F40"
                ],
                borderWidth: 2
            }
        ]
    };

    // Category distribution data (Bar chart)
    const categoryChartData = {
        labels: Object.keys(statistics.byCategory || {}),
        datasets: [
            {
                label: "Laporan per Kategori",
                data: Object.values(statistics.byCategory || {}),
                backgroundColor: "#36A2EB",
                borderColor: "#36A2EB",
                borderWidth: 1
            }
        ]
    };

    // Trends data (Line chart)
    const trendsChartData = {
        labels: (trends || []).map(t => t.period),
        datasets: [
            {
                label: "Total Laporan",
                data: (trends || []).map(t => t.total),
                borderColor: "#FF6384",
                backgroundColor: "rgba(255, 99, 132, 0.1)",
                tension: 0.4,
                fill: true
            },
            {
                label: "Menunggu",
                data: (trends || []).map(t => t.pending),
                borderColor: "#FFCE56",
                backgroundColor: "rgba(255, 206, 86, 0.1)",
                tension: 0.4,
                fill: true
            },
            {
                label: "Selesai",
                data: (trends || []).map(t => t.completed),
                borderColor: "#4BC0C0",
                backgroundColor: "rgba(75, 192, 192, 0.1)",
                tension: 0.4,
                fill: true
            }
        ]
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: true,
        plugins: {
            legend: {
                position: "bottom"
            }
        }
    };

    return (
        <div className="chart-section">
            <h2>📈 Visualisasi Data</h2>

            <div className="charts-container">
                {/* Status Distribution - Pie Chart */}
                <div className="chart-card">
                    <h3>Distribusi Laporan Berdasarkan Status</h3>
                    <div className="chart-wrapper">
                        <Pie data={statusChartData} options={chartOptions} />
                    </div>
                </div>

                {/* Category Distribution - Bar Chart */}
                <div className="chart-card">
                    <h3>Perbandingan Laporan Berdasarkan Kategori</h3>
                    <div className="chart-wrapper">
                        <Bar data={categoryChartData} options={chartOptions} />
                    </div>
                </div>
            </div>

            {/* Trends - Line Chart (Full Width) */}
            {trends && trends.length > 0 && (
                <div className="chart-card full-width">
                    <h3>Tren Laporan Berdasarkan Waktu</h3>
                    <div className="chart-wrapper tall">
                        <Line data={trendsChartData} options={chartOptions} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChartSection;
