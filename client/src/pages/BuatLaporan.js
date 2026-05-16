import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './BuatLaporan.css';

const BuatLaporan = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    nama_pelapor: '',
    kategori: '',
    deskripsi: '',
    no_whatsapp: '',
    latitude: '',
    longitude: ''
  });
  const [foto, setFoto] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setFoto(e.target.files[0]);
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        setFormData({
          ...formData,
          latitude: position.coords.latitude.toFixed(8),
          longitude: position.coords.longitude.toFixed(8)
        });
      }, (err) => {
        alert("Gagal mendapatkan lokasi: " + err.message);
      });
    } else {
      alert("Geolocation tidak didukung oleh browser ini.");
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.nama_pelapor.trim()) newErrors.nama_pelapor = "Nama pelapor wajib diisi.";
    if (!formData.kategori.trim()) newErrors.kategori = "Kategori laporan wajib diisi.";
    if (!formData.deskripsi.trim()) newErrors.deskripsi = "Deskripsi keluhan wajib diisi.";
    if (!formData.no_whatsapp.trim()) newErrors.no_whatsapp = "Nomor WhatsApp wajib diisi.";
    if (!formData.latitude || !formData.longitude) newErrors.lokasi = "Lokasi GPS wajib diisi.";
    if (!foto) newErrors.foto = "Upload foto wajib.";
    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validationErrors = validateForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    const data = new FormData();
    data.append('nama_pelapor', formData.nama_pelapor);
    data.append('kategori', formData.kategori);
    data.append('deskripsi', formData.deskripsi);
    data.append('no_whatsapp', formData.no_whatsapp);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);
    if (foto) data.append('foto', foto);

    console.log("✅ FormData sebelum submit:");
    for (let [key, value] of data.entries()) {
      console.log(`  ${key}:`, value);
    }

    try {
      console.log("📤 Mengirim POST ke http://localhost:5000/api/laporan");
      const res = await fetch('http://localhost:5000/api/laporan', {
        method: 'POST',
        body: data
      });

      console.log("📥 Server response status:", res.status);
      const responseText = await res.text();
      console.log("📥 Server response text:", responseText);

      if (res.ok) {
        console.log("✅ Sukses! Data berhasil dikirim.");
        const result = JSON.parse(responseText);
        alert(result.message || "Laporan berhasil dikirim!");
        navigate('/laporan');
      } else {
        try {
          const errData = JSON.parse(responseText);
          console.error("❌ Server error response:", errData);
          
          if (errData.message) {
            alert("Gagal mengirim laporan: " + errData.message);
          } else if (errData.error) {
            alert("Gagal mengirim laporan: " + errData.error);
          } else if (errData.errors && typeof errData.errors === 'object') {
            const errorMessages = Object.values(errData.errors).join(", ");
            alert("Gagal mengirim laporan: " + errorMessages);
          } else {
            alert("Gagal mengirim laporan: " + (res.statusText || "Server error"));
          }
        } catch (parseErr) {
          console.error("❌ Cannot parse error response:", parseErr);
          alert("Gagal mengirim laporan: Server error (Status " + res.status + ")");
        }
      }
    } catch (err) {
      console.error("❌ Network error:", err);
      alert("Terjadi kesalahan jaringan: " + err.message);
    } finally {
      console.log("🔄 setLoading(false)");
      setLoading(false);
    }
  };

  return (
    <div className="buat-laporan-wrapper">
      <div className="form-card">
        <h2 className="form-title">Buat Laporan Warga</h2>
        <p className="form-subtitle">Silakan lengkapi form di bawah ini untuk melaporkan kerusakan fasilitas umum</p>
        
        <form onSubmit={handleSubmit} className="laporan-form">
          <div className="form-group">
            <label>Nama Pelapor</label>
            <input 
              type="text" 
              name="nama_pelapor" 
              value={formData.nama_pelapor} 
              onChange={handleChange} 
              placeholder="Masukkan nama pelapor" 
              required 
            />
            {errors.nama_pelapor && <span className="error">{errors.nama_pelapor}</span>}
          </div>

          <div className="form-group">
            <label>Kategori Laporan</label>
            <select 
              name="kategori" 
              value={formData.kategori} 
              onChange={handleChange} 
              required
            >
              <option value="" disabled>Pilih Kategori Fasilitas Umum</option>
              <option value="Jalan Rusak">Jalan Rusak</option>
              <option value="Lampu Jalan">Lampu Jalan</option>
              <option value="Rambu Lalu Lintas">Rambu Lalu Lintas</option>
              <option value="Drainase / Selokan">Drainase / Selokan</option>
              <option value="Jembatan">Jembatan</option>
              <option value="Trotoar">Trotoar</option>
              <option value="Taman / Ruang Terbuka">Taman / Ruang Terbuka</option>
              <option value="Tempat Sampah">Tempat Sampah</option>
              <option value="Fasilitas Umum Lainnya">Fasilitas Umum Lainnya</option>
            </select>
            {errors.kategori && <span className="error">{errors.kategori}</span>}
          </div>

          <div className="form-group">
            <label>Deskripsi Keluhan</label>
            <textarea 
              name="deskripsi" 
              value={formData.deskripsi} 
              onChange={handleChange} 
              placeholder="Jelaskan detail kerusakan yang Anda temukan..." 
              rows="5" 
              required 
            ></textarea>
            {errors.deskripsi && <span className="error">{errors.deskripsi}</span>}
          </div>

          <div className="form-group">
            <label>Nomor WhatsApp</label>
            <input 
              type="text" 
              name="no_whatsapp" 
              value={formData.no_whatsapp} 
              onChange={handleChange} 
              placeholder="08xxxxxxxxxx" 
              required 
            />
            {errors.no_whatsapp && <span className="error">{errors.no_whatsapp}</span>}
          </div>

          <div className="form-group">
            <label>Upload Foto Kerusakan</label>
            <input type="file" accept="image/*" onChange={handleFileChange} className="file-input" />
            {errors.foto && <span className="error">{errors.foto}</span>}
          </div>

          <div className="gps-section">
            <label>Lokasi GPS</label>
            <button type="button" onClick={getLocation} className="gps-btn">
              📍 Ambil Lokasi Saya
            </button>
            <div className="gps-display">
              <div className="gps-box">
                <span className="gps-label">LATITUDE</span>
                <span className="gps-value">{formData.latitude || '-'}</span>
              </div>
              <div className="gps-box">
                <span className="gps-label">LONGITUDE</span>
                <span className="gps-value">{formData.longitude || '-'}</span>
              </div>
            </div>
            {errors.lokasi && <span className="error">{errors.lokasi}</span>}
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            {loading ? "Mengirim..." : "Kirim Laporan"}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BuatLaporan;
