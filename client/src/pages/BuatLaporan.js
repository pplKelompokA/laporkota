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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.kategori) {
      alert("Pilih kategori laporan!");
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

    try {
      const res = await fetch('http://localhost:5000/api/laporan', {
        method: 'POST',
        body: data
      });

      if (res.ok) {
        alert("Laporan berhasil dikirim!");
        navigate('/laporan');
      } else {
        const errData = await res.json();
        alert("Gagal mengirim laporan: " + (errData.error || "Unknown error"));
      }
    } catch (err) {
      alert("Terjadi kesalahan: " + err.message);
    } finally {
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
          </div>

          <div className="form-group">
            <label>Upload Foto Kerusakan</label>
            <input type="file" accept="image/*" onChange={handleFileChange} className="file-input" />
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
