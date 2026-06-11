import api from "./api";

export const statistikAPI = {
    /**
     * Get aggregated statistics data including summary, status breakdown, 
     * category breakdown, and trend based on applied filters.
     * @param {Object} filters - Filter criteria
     * @param {string} filters.status - 'semua' or specific status
     * @param {string} filters.kategori - 'semua' or specific category name
     * @param {string} filters.dariTanggal - Start date (YYYY-MM-DD)
     * @param {string} filters.sampaiTanggal - End date (YYYY-MM-DD)
     * @param {string} filters.periodeTren - 'bulanan' or 'harian'
     */
    getFilteredData: (filters = {}) => {
        const params = new URLSearchParams();
        
        if (filters.status && filters.status !== "semua") {
            params.append("status", filters.status);
        }
        if (filters.kategori && filters.kategori !== "semua") {
            params.append("kategori", filters.kategori);
        }
        if (filters.dariTanggal) {
            params.append("dateFrom", filters.dariTanggal);
        }
        if (filters.sampaiTanggal) {
            params.append("dateTo", filters.sampaiTanggal);
        }
        if (filters.periodeTren) {
            params.append("period", filters.periodeTren);
        }

        return api.get(`/api/statistik/filter?${params.toString()}`);
    }
};

export default statistikAPI;
