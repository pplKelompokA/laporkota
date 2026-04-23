import React, { useState, useEffect, useCallback } from "react";
import io from "socket.io-client";
import axios from "axios";
import { format } from "date-fns";
import "../styles/AdminDashboard.css";
import SummaryCards from "../components/dashboard/SummaryCards";
import ChartSection from "../components/dashboard/ChartSection";
import PriorityReports from "../components/dashboard/PriorityReports";
import RecentActivities from "../components/dashboard/RecentActivities";
import AlertsSection from "../components/dashboard/AlertsSection";
import FilterPanel from "../components/dashboard/FilterPanel";
import ExportModal from "../components/dashboard/ExportModal";

const AdminDashboard = () => {
    const [statistics, setStatistics] = useState(null);
    const [priorityReports, setPriorityReports] = useState([]);
    const [activities, setActivities] = useState([]);
    const [alerts, setAlerts] = useState([]);
    const [trends, setTrends] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        status: "",
        kategori: "",
        dateFrom: "",
        dateTo: "",
        trendPeriod: "daily"
    });
    const [showExportModal, setShowExportModal] = useState(false);
    const [socket, setSocket] = useState(null);

    // Initialize Socket.io
    useEffect(() => {
        const newSocket = io(window.location.origin, {
            reconnection: true,
            reconnectionDelay: 1000,
            reconnectionAttempts: 5
        });

        newSocket.on("connect", () => {
            console.log("✅ Connected to server");
            newSocket.emit("subscribe:dashboard");
        });

        newSocket.on("dashboard:update", (data) => {
            console.log("📊 Dashboard update received:", data);
            fetchDashboardData();
        });

        setSocket(newSocket);

        return () => newSocket.close();
    }, []);

    // Fetch all dashboard data
    const fetchDashboardData = useCallback(async () => {
        setLoading(true);
        try {
            const [statsRes, priorityRes, activitiesRes, alertsRes, trendsRes] = await Promise.all([
                axios.get("/api/dashboard/statistics"),
                axios.get("/api/dashboard/priority-reports?limit=5"),
                axios.get("/api/dashboard/activities?limit=10"),
                axios.get("/api/dashboard/alerts"),
                axios.get(`/api/dashboard/trends?period=${filters.trendPeriod}`)
            ]);

            setStatistics(statsRes.data.data);
            setPriorityReports(priorityRes.data.data);
            setActivities(activitiesRes.data.data);
            setAlerts(alertsRes.data.data);
            setTrends(trendsRes.data.data);
        } catch (error) {
            console.error("Error fetching dashboard data:", error);
        } finally {
            setLoading(false);
        }
    }, [filters.trendPeriod]);

    // Initial fetch
    useEffect(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    // Handle filter changes
    const handleFilterChange = useCallback((newFilters) => {
        setFilters(prev => ({ ...prev, ...newFilters }));
    }, []);

    // Refresh data
    const handleRefresh = useCallback(() => {
        fetchDashboardData();
    }, [fetchDashboardData]);

    if (loading && !statistics) {
        return <div className="admin-dashboard loading">Loading dashboard...</div>;
    }

    return (
        <div className="admin-dashboard">
            {/* Header */}
            <div className="dashboard-header">
                <div className="header-content">
                    <h1>Statistik</h1>
                    <p>Monitoring Laporan Fasilitas Umum Secara Real-Time</p>
                </div>
                <div className="header-actions">
                    <button className="btn btn-export" onClick={() => setShowExportModal(true)}>
                        📥 Export Data
                    </button>
                </div>
            </div>

            {/* Summary Cards */}
            {statistics && <SummaryCards data={statistics} />}

            {/* Filter Panel */}
            <FilterPanel onFilterChange={handleFilterChange} />

            {/* Alerts Section */}
            {alerts.length > 0 && <AlertsSection alerts={alerts} />}

            {/* Charts Section */}
            {statistics && <ChartSection statistics={statistics} trends={trends} />}

            {/* Content Grid */}
            <div className="dashboard-grid">
                {/* Priority Reports */}
                <div className="dashboard-section">
                    <h2>🔴 Laporan Prioritas (Vote Tertinggi)</h2>
                    <PriorityReports reports={priorityReports} />
                </div>

                {/* Recent Activities */}
                <div className="dashboard-section">
                    <h2>⚡ Aktivitas Terbaru</h2>
                    <RecentActivities activities={activities} />
                </div>
            </div>

            {/* Export Modal */}
            <ExportModal
                isOpen={showExportModal}
                onClose={() => setShowExportModal(false)}
                filters={filters}
            />
        </div>
    );
};

export default AdminDashboard;
