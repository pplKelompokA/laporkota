import { useEffect, useState } from "react";
import {
  laporanAPI,
  kategoriAPI,
  dashboardAPI,
} from "../services/laporanService";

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

        console.log("DATA LAPORAN DARI API:", response);

        if (Array.isArray(response)) {
          setData(response);
          setPagination({});
        } else {
          setData(response.data || []);
          setPagination(response.pagination || {});
        }

        setError(null);
      } catch (err) {
        console.error("ERROR AMBIL LAPORAN:", err);
        setError(err.message || "Terjadi kesalahan");
        setData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [JSON.stringify(filters)]);

  return { data, loading, error, pagination };
};

// Hook for fetching single laporan
export const useLaporanById = (id) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(!!id);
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

        if (response && response.data) {
          setData(response.data);
        } else {
          setData(response);
        }

        setError(null);
      } catch (err) {
        console.error("ERROR AMBIL DETAIL LAPORAN:", err);
        setError(err.message || "Terjadi kesalahan");
        setData(null);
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

        if (Array.isArray(response)) {
          setData(response);
        } else {
          setData(response.data || []);
        }

        setError(null);
      } catch (err) {
        console.error("ERROR AMBIL KATEGORI:", err);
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
        console.error("ERROR AMBIL STATISTIK:", err);
        setError(err.message || "Terjadi kesalahan");

        setData({
          totalLaporan: 0,
          byStatus: {
            menunggu: 0,
            diproses: 0,
            selesai: 0,
          },
          byCategory: {},
        });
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
        console.error("ERROR AMBIL OVERVIEW:", err);
        setError(err.message || "Terjadi kesalahan");
        setData(null);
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
  useDashboardOverview,
};