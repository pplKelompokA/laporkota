import axios from "axios";

const API_BASE = "/api/dashboard";

const dashboardService = {
    // Get comprehensive statistics
    getStatistics: () => axios.get(`${API_BASE}/statistics`),

    // Get priority reports (sorted by votes)
    getPriorityReports: (limit = 10) =>
        axios.get(`${API_BASE}/priority-reports?limit=${limit}`),

    // Get recent activities
    getActivities: (limit = 20) =>
        axios.get(`${API_BASE}/activities?limit=${limit}`),

    // Get trends data
    getTrends: (period = "daily") =>
        axios.get(`${API_BASE}/trends?period=${period}`),

    // Get alerts
    getAlerts: () => axios.get(`${API_BASE}/alerts`),

    // Get chart data
    getChartData: (type = "status", days = 30) =>
        axios.get(`${API_BASE}/chart-data?type=${type}&days=${days}`),

    // Get filtered reports
    getFilteredReports: (filters) => {
        const params = new URLSearchParams();
        if (filters.status) params.append("status", filters.status);
        if (filters.kategori) params.append("kategori", filters.kategori);
        if (filters.dateFrom) params.append("dateFrom", filters.dateFrom);
        if (filters.dateTo) params.append("dateTo", filters.dateTo);
        if (filters.limit) params.append("limit", filters.limit);
        if (filters.offset) params.append("offset", filters.offset);

        return axios.get(`${API_BASE}/filtered-reports?${params}`);
    },

    // Export data (returns blob)
    exportData: (format = "excel", filters = {}) => {
        const params = new URLSearchParams({ format });
        if (filters.status) params.append("status", filters.status);
        if (filters.kategori) params.append("kategori", filters.kategori);

        return axios.get(`${API_BASE}/export?${params}`, {
            responseType: "blob"
        });
    }
};

export default dashboardService;
