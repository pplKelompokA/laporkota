import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useKategori } from '../../hooks/useAPI';
import { laporanAPI } from '../../services/laporanService';
import { toast } from "react-toastify";
import '../../styles/FormLaporan.css';

const FormLaporan = () => {
  const navigate = useNavigate();
  const { data: categories, loading: categoriesLoading } = useKategori();

  const [formData, setFormData] = useState({
    judul_laporan: "",
    deskripsi: "",
    id_kategori: "",
    lokasi_alamat: "",
    latitude: "",
    longitude: ""
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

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

    if (!formData.judul_laporan.trim()) {
      newErrors.judul_laporan = "Judul laporan harus diisi";
    }

    if (!formData.id_kategori) {
      newErrors.id_kategori = "Kategori harus dipilih";
    }

    if (!formData.lokasi_alamat.trim()) {
      newErrors.lokasi_alamat = "Lokasi/Alamat harus diisi";
    }

    if (formData.latitude && isNaN(parseFloat(formData.latitude))) {
      newErrors.latitude = "Latitude harus berupa angka";
    }

    if (formData.longitude && isNaN(parseFloat(formData.longitude))) {
      newErrors.longitude = "Longitude harus berupa angka";
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validate();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setIsSubmitting(true);
    try {
      const submitData = {
        judul_laporan: formData.judul_laporan,
        deskripsi: formData.deskripsi || null,
        id_kategori: formData.id_kategori,
        lokasi_alamat: formData.lokasi_alamat,
        latitude: formData.latitude ? parseFloat(formData.latitude) : null,
        longitude: formData.longitude ? parseFloat(formData.longitude) : null,
        status_laporan: "menunggu"
      };

      const response = await laporanAPI.create(submitData);

      if (response.data.success) {
        toast.success("Laporan berhasil dibuat!");
        setTimeout(() => {
          navigate("/dashboard");
        }, 1500);
      } else {
        toast.error(response.data.message || "Gagal membuat laporan");
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      toast.error(error.message || "Gagal membuat laporan");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (window.confirm("Batalkan pembuatan laporan?")) {
      navigate("/dashboard");
    }
  };

  return (
    <div className="form-laporan-container">
      <div className="form-laporan">
        <div className="form-header">
          <h1 data-testid="form-laporan-title">Buat Laporan Baru</h1>
          <p className="form-subtitle">Laporkan masalah/kerusakan infrastruktur kota kepada pemerintah</p>
        </div>

        <form onSubmit={handleSubmit} data-testid="form-laporan">
          {/* Judul Laporan */}
          <div className="form-group">
            <label htmlFor="judul_laporan" className="form-label">
              Judul Laporan <span className="required">*</span>
            </label>
            <input
              type="text"
              id="judul_laporan"
              name="judul_laporan"
              value={formData.judul_laporan}
              onChange={handleChange}
              placeholder="Contoh: Jalan Berlubang di Jl. Merdeka"
              className={`form-input ${errors.judul_laporan ? "input-error" : ""}`}
              disabled={isSubmitting}
              data-testid="input-judul"
            />
            {errors.judul_laporan && (
              <span className="error-message">{errors.judul_laporan}</span>
            )}
          </div>

          {/* Kategori */}
          <div className="form-group">
            <label htmlFor="id_kategori" className="form-label">
              Kategori <span className="required">*</span>
            </label>
            {categoriesLoading ? (
              <div className="loading-skeleton" style={{ height: "42px" }} />
            ) : (
              <select
                id="id_kategori"
                name="id_kategori"
                value={formData.id_kategori}
                onChange={handleChange}
                className={`form-select ${errors.id_kategori ? "input-error" : ""}`}
                disabled={isSubmitting}
                data-testid="dropdown-kategori"
              >
                <option value="">-- Pilih Kategori --</option>
                {categories && categories.filter(k => k.status_kategori === "aktif").map(kategori => (
                  <option key={kategori.id_kategori} value={kategori.id_kategori}>
                    {kategori.nama_kategori}
                  </option>
                ))}
              </select>
            )}
            {errors.id_kategori && (
              <span className="error-message">{errors.id_kategori}</span>
            )}
          </div>

          {/* Deskripsi */}
          <div className="form-group">
            <label htmlFor="deskripsi" className="form-label">
              Deskripsi
            </label>
            <textarea
              id="deskripsi"
              name="deskripsi"
              value={formData.deskripsi}
              onChange={handleChange}
              placeholder="Jelaskan kondisi kerusakan, dampak, dan informasi tambahan..."
              className="form-textarea"
              disabled={isSubmitting}
              rows="4"
              data-testid="input-deskripsi"
            />
          </div>

          {/* Lokasi */}
          <div className="form-group">
            <label htmlFor="lokasi_alamat" className="form-label">
              Lokasi / Alamat <span className="required">*</span>
            </label>
            <input
              type="text"
              id="lokasi_alamat"
              name="lokasi_alamat"
              value={formData.lokasi_alamat}
              onChange={handleChange}
              placeholder="Contoh: Jl. Merdeka No. 10, Jakarta Pusat"
              className={`form-input ${errors.lokasi_alamat ? "input-error" : ""}`}
              disabled={isSubmitting}
              data-testid="input-lokasi"
            />
            {errors.lokasi_alamat && (
              <span className="error-message">{errors.lokasi_alamat}</span>
            )}
          </div>

          {/* Koordinat */}
          <div className="form-row">
            <div className="form-group">
              <label htmlFor="latitude" className="form-label">
                Latitude
              </label>
              <input
                type="text"
                id="latitude"
                name="latitude"
                value={formData.latitude}
                onChange={handleChange}
                placeholder="Contoh: -6.1753"
                className={`form-input ${errors.latitude ? "input-error" : ""}`}
                disabled={isSubmitting}
                data-testid="input-latitude"
              />
              {errors.latitude && (
                <span className="error-message">{errors.latitude}</span>
              )}
            </div>

            <div className="form-group">
              <label htmlFor="longitude" className="form-label">
                Longitude
              </label>
              <input
                type="text"
                id="longitude"
                name="longitude"
                value={formData.longitude}
                onChange={handleChange}
                placeholder="Contoh: 106.8249"
                className={`form-input ${errors.longitude ? "input-error" : ""}`}
                disabled={isSubmitting}
                data-testid="input-longitude"
              />
              {errors.longitude && (
                <span className="error-message">{errors.longitude}</span>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className="form-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={handleCancel}
              disabled={isSubmitting}
              data-testid="btn-cancel-laporan"
            >
              Batal
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting}
              data-testid="btn-kirim-laporan"
            >
              {isSubmitting ? "Mengirim..." : "Kirim Laporan"}
            </button>
          </div>

          {/* Help Text */}
          <div className="form-help">
            <p><strong>Tips:</strong> Isi semua field yang ditandai dengan tanda bintang (*). Semakin detail informasi yang Anda berikan, semakin cepat pemerintah dapat menangani laporan Anda.</p>
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormLaporan;
