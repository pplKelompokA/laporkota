import { useState, useCallback } from "react";
import { toast } from "react-toastify";
import { kategoriAPI } from "../services/laporanService";

export const useKategoriManagement = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch all categories
  const fetchKategori = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await kategoriAPI.getAll();
      if (response.data.success) {
        setData(response.data.data || []);
      } else {
        setError(response.data.message || "Failed to fetch categories");
      }
    } catch (err) {
      setError(err.message || "Failed to fetch categories");
      console.error("Error fetching categories:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Add new category
  const addKategori = useCallback(async (kategoriData) => {
    try {
      const response = await kategoriAPI.create(kategoriData);
      if (response.data.success) {
        toast.success("Kategori berhasil ditambahkan");
        await fetchKategori();
        return true;
      } else {
        toast.error(response.data.message || "Gagal menambahkan kategori");
        return false;
      }
    } catch (err) {
      toast.error(err.message || "Gagal menambahkan kategori");
      console.error("Error adding category:", err);
      return false;
    }
  }, [fetchKategori]);

  // Update category
  const updateKategori = useCallback(async (id, kategoriData) => {
    try {
      const response = await kategoriAPI.update(id, kategoriData);
      if (response.data.success) {
        toast.success("Kategori berhasil diperbarui");
        await fetchKategori();
        return true;
      } else {
        toast.error(response.data.message || "Gagal memperbarui kategori");
        return false;
      }
    } catch (err) {
      toast.error(err.message || "Gagal memperbarui kategori");
      console.error("Error updating category:", err);
      return false;
    }
  }, [fetchKategori]);

  // Delete category
  const deleteKategori = useCallback(async (id) => {
    try {
      const response = await kategoriAPI.delete(id);
      if (response.data.success) {
        toast.success("Kategori berhasil dihapus");
        await fetchKategori();
        return true;
      } else {
        toast.error(response.data.message || "Gagal menghapus kategori");
        return false;
      }
    } catch (err) {
      toast.error(err.message || "Gagal menghapus kategori");
      console.error("Error deleting category:", err);
      return false;
    }
  }, [fetchKategori]);

  return {
    data,
    loading,
    error,
    fetchKategori,
    addKategori,
    updateKategori,
    deleteKategori,
    refetch: fetchKategori
  };
};
