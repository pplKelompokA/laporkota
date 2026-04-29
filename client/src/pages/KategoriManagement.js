import React, { useEffect, useState } from "react";
import { useKategoriManagement } from "../hooks/useKategoriManagement";
import KategoriForm from "../components/kategori/KategoriForm";
import "../styles/KategoriManagement.css";

const KategoriManagement = () => {
  const { data, loading, error, fetchKategori, addKategori, updateKategori, deleteKategori } = useKategoriManagement();
  const [showForm, setShowForm] = useState(false);
  const [selectedKategori, setSelectedKategori] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchKategori();
  }, []);

  const handleAddClick = () => {
    setSelectedKategori(null);
    setShowForm(true);
  };

  const handleEditClick = (kategori) => {
    setSelectedKategori(kategori);
    setShowForm(true);
  };

  const handleDeleteClick = (id) => {
    if (window.confirm("Yakin ingin menghapus kategori ini?")) {
      deleteKategori(id);
    }
  };

  const handleFormSubmit = async (formData) => {
    setIsSubmitting(true);
    try {
      if (selectedKategori) {
        await updateKategori(selectedKategori.id_kategori, formData);
      } else {
        await addKategori(formData);
      }
      setShowForm(false);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setSelectedKategori(null);
  };

  return (
    <div className="kategori-management">
      {/* Header */}
      <div className="page-header" data-testid="kategori-header">
        <div>
          <h1>Manajemen Kategori</h1>
          <p className="page-subtitle">Kelola kategori laporan untuk sistem</p>
        </div>
        <button
          className="btn btn-add"
          onClick={handleAddClick}
          disabled={loading}
          data-testid="btn-tambah-kategori"
        >
          + Tambah Kategori
        </button>
      </div>

      {/* Error Message */}
      {error && (
        <div className="alert alert-error" role="alert">
          <span className="alert-icon">⚠️</span>
          <span>{error}</span>
          <button
            className="alert-close"
            onClick={() => fetchKategori()}
            aria-label="Coba lagi"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner"></div>
          <p>Memuat kategori...</p>
        </div>
      ) : data && data.length > 0 ? (
        /* Table */
        <div className="table-container">
          <table className="kategori-table" data-testid="kategori-table">
            <thead>
              <tr>
                <th>No</th>
                <th>ID Kategori</th>
                <th>Nama Kategori</th>
                <th>Status</th>
                <th>Dibuat Pada</th>
                <th>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {data.map((kategori, index) => (
                <tr
                  key={kategori.id_kategori}
                  className="table-row"
                  data-testid={`kategori-row-${kategori.id_kategori}`}
                >
                  <td>{index + 1}</td>
                  <td className="kategori-id">
                    <code>{kategori.id_kategori}</code>
                  </td>
                  <td className="kategori-name">{kategori.nama_kategori}</td>
                  <td>
                    <span
                      className={`status-badge status-${kategori.status_kategori || "aktif"}`}
                    >
                      {kategori.status_kategori === "aktif" ? "✓ Aktif" : "✗ Tidak Aktif"}
                    </span>
                  </td>
                  <td className="created-date">
                    {new Date(kategori.created_at).toLocaleDateString("id-ID", {
                      year: "numeric",
                      month: "short",
                      day: "numeric"
                    })}
                  </td>
                  <td className="action-buttons">
                    <button
                      className="btn btn-sm btn-edit"
                      onClick={() => handleEditClick(kategori)}
                      data-testid={`btn-edit-${kategori.id_kategori}`}
                      title="Edit kategori"
                    >
                      ✎ Edit
                    </button>
                    <button
                      className="btn btn-sm btn-delete"
                      onClick={() => handleDeleteClick(kategori.id_kategori)}
                      data-testid={`btn-delete-${kategori.id_kategori}`}
                      title="Hapus kategori"
                    >
                      🗑 Hapus
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Empty State */
        <div className="empty-state">
          <div className="empty-icon">📁</div>
          <h3>Belum Ada Kategori</h3>
          <p>Mulai dengan membuat kategori baru untuk sistem pelaporan Anda</p>
          <button
            className="btn btn-add"
            onClick={handleAddClick}
            data-testid="btn-tambah-kategori-empty"
          >
            + Buat Kategori Pertama
          </button>
        </div>
      )}

      {/* Form Modal */}
      <KategoriForm
        isOpen={showForm}
        onClose={handleFormClose}
        onSubmit={handleFormSubmit}
        initialData={selectedKategori}
        isLoading={isSubmitting}
      />
    </div>
  );
};

export default KategoriManagement;
