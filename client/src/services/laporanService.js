import api from "./api";

// Dashboard API calls
export const dashboardAPI = {
    getStatistics: () => api.get("/dashboard/statistics"),
    getOverview: () => api.get("/dashboard/overview"),
    getRecentReports: (limit = 5) => api.get(`/dashboard/recent-reports?limit=${limit}`)
};

// Laporan API calls
export const laporanAPI = {
    getAll: (filters = {}) => {
        const params = new URLSearchParams();
        if (filters.status) params.append("status", filters.status);
        if (filters.kategori) params.append("kategori", filters.kategori);
        if (filters.search) params.append("search", filters.search);
        if (filters.limit) params.append("limit", filters.limit);
        if (filters.offset) params.append("offset", filters.offset);

        return api.get(`/laporan?${params.toString()}`);
    },
    getById: (id) => api.get(`/laporan/${id}`),
    create: (data) => api.post("/laporan", data),
    update: (id, data) => api.put(`/laporan/${id}`, data),
    updateStatus: (id, status, alasan = null) => api.put(`/laporan/${id}/status`, { status, alasan_penolakan: alasan }),
    assignPetugas: (id, idPetugas) => api.put(`/laporan/${id}/assign`, { id_petugas: idPetugas }),
    unassignPetugas: (id) => api.put(`/laporan/${id}/unassign`, {}),
    getKategoriOptions: () => api.get("/laporan/options/kategori"),
    getStatusOptions: () => api.get("/laporan/options/status")
};

// Kategori API calls
export const kategoriAPI = {
    getAll: () => api.get("/kategori"),
    getById: (id) => api.get(`/kategori/${id}`),
    create: (data) => api.post("/kategori", data),
    update: (id, data) => api.put(`/kategori/${id}`, data),
    delete: (id) => api.delete(`/kategori/${id}`)
};

// Petugas API calls
export const petugasAPI = {
    getAll: () => api.get("/petugas"),
    getById: (id) => api.get(`/petugas/${id}`),
    create: (data) => api.post("/petugas", data),
    update: (id, data) => api.put(`/petugas/${id}`, data),
    delete: (id) => api.delete(`/petugas/${id}`)
};

export default {
    dashboardAPI,
    laporanAPI,
    kategoriAPI,
    petugasAPI
};
