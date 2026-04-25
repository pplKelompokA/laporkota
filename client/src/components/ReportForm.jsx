import { useState } from "react";
import WaModal from "./WAModal";

export default function ReportForm() {
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    deskripsi: "",
    kategori: "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.deskripsi || !form.kategori) {
      alert("Harap isi deskripsi dan kategori terlebih dahulu!");
      return;
    }
    setShowModal(true);
  };

  return (
    <div className="app-container">
      <div className="glass-card">
        <h2 className="title">Buat Laporan Baru</h2>
        <p className="subtitle">Laporkan kerusakan fasilitas umum di kota Anda agar segera ditindaklanjuti.</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Kategori Kerusakan</label>
            <select 
              className="form-input form-select"
              value={form.kategori}
              onChange={(e) => setForm({ ...form, kategori: e.target.value })}
              required
            >
              <option value="" disabled>Pilih Kategori...</option>
              <option value="Jalan Rusak">Jalan Rusak</option>
              <option value="Lampu Jalan Mati">Lampu Penerangan Jalan Mati</option>
              <option value="Fasilitas Taman">Fasilitas Taman Rusak</option>
              <option value="Saluran Air">Saluran Air Tersumbat</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Deskripsi Laporan</label>
            <textarea
              className="form-textarea"
              placeholder="Jelaskan secara detail mengenai kerusakan yang terjadi..."
              value={form.deskripsi}
              onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn-primary">
            Lanjut ke Pengiriman
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="5" y1="12" x2="19" y2="12"></line>
              <polyline points="12 5 19 12 12 19"></polyline>
            </svg>
          </button>
        </form>
      </div>

      {showModal && (
        <WaModal form={form} onClose={() => setShowModal(false)} />
      )}
    </div>
  );
}