import { useState, useEffect } from "react";
import { laporanAPI, kategoriAPI, dashboardAPI } from "../services/laporanService";

// Hook for fetching laporan with filters
export const useLaporan = (filters = {}) => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [pagination, setPagination] = useState({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await laporanAPI.getAll(filters);
                setData(response.data || []);
                setPagination(response.pagination || {});
                setError(null);
            } catch (err) {
                setError(err.message || "Terjadi kesalahan");
                setData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [filters]);

    return { data, loading, error, pagination };
};

// Hook for fetching single laporan
export const useLaporanById = (id) => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        if (!id) {
            setLoading(false);
            return;
        }

        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await laporanAPI.getById(id);
                setData(response.data || response);
                setError(null);
            } catch (err) {
                setError(err.message || "Terjadi kesalahan");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    return { data, loading, error };
};

// Hook for fetching categories
export const useKategori = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await kategoriAPI.getAll();
                setData(response.data || response);
                setError(null);
            } catch (err) {
                setError(err.message || "Terjadi kesalahan");
                setData([]);
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return { data, loading, error };
};

// Hook for fetching dashboard statistics
export const useDashboardStatistics = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await dashboardAPI.getStatistics();
                setData(response.data || response);
                setError(null);
            } catch (err) {
                setError(err.message || "Terjadi kesalahan");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return { data, loading, error };
};

// Hook for fetching dashboard overview
export const useDashboardOverview = () => {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const response = await dashboardAPI.getOverview();
                setData(response.data || response);
                setError(null);
            } catch (err) {
                setError(err.message || "Terjadi kesalahan");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    return { data, loading, error };
};

export default {
    useLaporan,
    useLaporanById,
    useKategori,
    useDashboardStatistics,
    useDashboardOverview
};
