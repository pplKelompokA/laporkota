import React, { useState, useEffect } from "react";
import "../../styles/KategoriForm.css";

export const KategoriForm = ({ isOpen, onClose, onSubmit, initialData = null, isLoading = false }) => {
  const [formData, setFormData] = useState({
    nama_kategori: "",
    status_kategori: "aktif"
  });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (initialData) {
      setFormData({
        nama_kategori: initialData.nama_kategori || "",
        status_kategori: initialData.status_kategori || "aktif"
      });
    } else {
      setFormData({
        nama_kategori: "",
        status_kategori: "aktif"
      });
    }
    setErrors({});
  }, [initialData, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const validate = () => {
    const newErrors = {};
    if (!formData.nama_kategori.trim()) {
      newErrors.nama_kategori = "Nama kategori harus diisi";
    }
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const newErrors = validate();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    onSubmit(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="modal-title" data-testid="kategori-form-title">
            {initialData ? "Edit Kategori" : "Tambah Kategori"}
          </h2>
          <button
            className="modal-close-btn"
            onClick={onClose}
            disabled={isLoading}
          >
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} data-testid="kategori-form">
          <div className="form-group">
            <label htmlFor="nama_kategori" className="form-label">
              Nama Kategori <span className="required">*</span>
            </label>
            <input
              type="text"
              id="nama_kategori"
              name="nama_kategori"
              value={formData.nama_kategori}
              onChange={handleChange}
              placeholder="Contoh: Infrastruktur"
              className={`form-input ${errors.nama_kategori ? "input-error" : ""}`}
              disabled={isLoading}
              data-testid="input-nama-kategori"
            />
            {errors.nama_kategori && (
              <span className="error-message">{errors.nama_kategori}</span>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="status_kategori" className="form-label">
              Status
            </label>
            <select
              id="status_kategori"
              name="status_kategori"
              value={formData.status_kategori}
              onChange={handleChange}
              className="form-select"
              disabled={isLoading}
              data-testid="select-status-kategori"
            >
              <option value="aktif">Aktif</option>
              <option value="tidak_aktif">Tidak Aktif</option>
            </select>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={isLoading}
              data-testid="btn-cancel-kategori"
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isLoading}
              data-testid="btn-save-kategori"
            >
              {isLoading ? "Menyimpan..." : "Simpan"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default KategoriForm;
