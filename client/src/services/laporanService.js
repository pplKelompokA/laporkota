import api from "./api";

// Dashboard API calls
export const dashboardAPI = {
    getStatistics: () => api.get("/api/statistik"),
    getOverview: () => api.get("/api/statistik/overview"),
    getRecentReports: (limit = 5) => api.get(`/api/laporan?limit=${limit}`)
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

        return api.get(`/api/laporan?${params.toString()}`);
    },
    getById: (id) => api.get(`/api/laporan/${id}`),
    create: (data) => api.post("/api/laporan", data),
    update: (id, data) => api.put(`/api/laporan/${id}`, data),
    updateStatus: (id, status, alasan = null) => api.put(`/api/laporan/${id}/status`, { status, alasan_penolakan: alasan }),
    assignPetugas: (id, idPetugas) => api.put(`/api/laporan/${id}/assign`, { id_petugas: idPetugas }),
    unassignPetugas: (id) => api.put(`/api/laporan/${id}/unassign`, {}),
    getKategoriOptions: () => api.get("/api/laporan/options/kategori"),
    getStatusOptions: () => api.get("/api/laporan/options/status")
};

// Kategori API calls
export const kategoriAPI = {
    getAll: () => api.get("/api/kategori"),
    getById: (id) => api.get(`/api/kategori/${id}`),
    create: (data) => api.post("/api/kategori", data),
    update: (id, data) => api.put(`/api/kategori/${id}`, data),
    delete: (id) => api.delete(`/api/kategori/${id}`)
};

// Petugas API calls
export const petugasAPI = {
    getAll: () => api.get("/api/users?role=petugas"),
    getById: (id) => api.get(`/api/users/${id}`),
    create: (data) => {
        // Map the data to match the users API payload
        return api.post("/api/users", {
            ...data,
            role: "petugas",
            password: "Password123" // Default password for newly created petugas from this old menu
        });
    },
    update: (id, data) => api.put(`/api/users/${id}`, data),
    delete: (id) => api.delete(`/api/users/${id}`)
};

export default {
    dashboardAPI,
    laporanAPI,
    kategoriAPI,
    petugasAPI
};
