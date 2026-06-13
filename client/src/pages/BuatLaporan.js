import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { MapPin, Send, AlertCircle } from 'lucide-react';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './BuatLaporan.css';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const LocationPicker = ({ position, setPosition }) => {
  useMapEvents({
    click(e) {
      setPosition({
        latitude: e.latlng.lat.toFixed(8),
        longitude: e.latlng.lng.toFixed(8)
      });
    }
  });
  return position && position.latitude ? (
    <Marker position={[position.latitude, position.longitude]} />
  ) : null;
};

const BuatLaporan = () => {
  const { user, token } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [mapCenter, setMapCenter] = useState([-6.200000, 106.816666]); // Default Jakarta
  const [kategoriList, setKategoriList] = useState([]);
  const [formData, setFormData] = useState({
    id_kategori: '',
    judul_laporan: '',
    lokasi_alamat: '',
    latitude: '',
    longitude: ''
  });
  const [foto, setFoto] = useState(null);
  const [errors, setErrors] = useState({});

  // Ambil daftar kategori dari DB
  useEffect(() => {
    fetch('http://localhost:5000/api/kategori')
      .then(res => res.json())
      .then(data => {
        if (data.success && Array.isArray(data.data)) {
          setKategoriList(data.data);
        } else if (Array.isArray(data)) {
          setKategoriList(data);
        }
      })
      .catch(() => {
        // Fallback statis jika API gagal
        setKategoriList([
          { id_kategori: 'KAT-01', nama_kategori: 'Infrastruktur' },
          { id_kategori: 'KAT-02', nama_kategori: 'Penerangan' },
          { id_kategori: 'KAT-03', nama_kategori: 'Kebersihan' },
          { id_kategori: 'KAT-04', nama_kategori: 'Drainase' },
          { id_kategori: 'KAT-05', nama_kategori: 'Fasilitas Umum' },
        ]);
      });
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: '' });
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    setFoto(selectedFile);
    if (selectedFile && errors.foto) {
      setErrors(prev => ({ ...prev, foto: '' }));
    }
  };

  const getLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude.toFixed(8);
          const lng = position.coords.longitude.toFixed(8);
          setFormData({
            ...formData,
            latitude: lat,
            longitude: lng
          });
          setMapCenter([lat, lng]);
          setErrors({ ...errors, lokasi: '' });
        },
        (err) => {
          alert('Gagal mendapatkan lokasi: ' + err.message);
        }
      );
    } else {
      alert('Geolocation tidak didukung oleh browser ini.');
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.id_kategori) newErrors.id_kategori = 'Kategori laporan wajib dipilih.';
    if (!formData.judul_laporan.trim()) newErrors.judul_laporan = 'Judul laporan wajib diisi.';
    if (!foto) newErrors.foto = 'Foto kerusakan wajib diunggah.';
    if (!formData.latitude || !formData.longitude) newErrors.lokasi = 'Lokasi GPS wajib diambil.';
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
    data.append('id_kategori', formData.id_kategori);
    data.append('judul_laporan', formData.judul_laporan);
    data.append('lokasi_alamat', formData.lokasi_alamat);
    data.append('latitude', formData.latitude);
    data.append('longitude', formData.longitude);
    if (foto) data.append('foto', foto);

    try {
      const res = await fetch('http://localhost:5000/api/laporan', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: data
      });

      const result = await res.json();

      if (res.ok) {
        alert(result.message || 'Laporan berhasil dikirim!');
        navigate('/laporanku');
      } else {
        alert('Gagal mengirim laporan: ' + (result.message || 'Server error'));
      }
    } catch (err) {
      alert('Terjadi kesalahan jaringan: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="buat-laporan-wrapper">
      <div className="form-card">
        <h2 className="form-title">Buat Laporan Warga</h2>
        <p className="form-subtitle">Silakan lengkapi form di bawah ini untuk melaporkan kerusakan fasilitas umum</p>

        <div className="user-display-info">
          <p><strong>Pelapor:</strong> {user?.nama || 'Memuat...'}</p>
        </div>

        <form onSubmit={handleSubmit} className="laporan-form">

          <div className="form-group">
            <label>Kategori Laporan <span className="required">*</span></label>
            <select
              name="id_kategori"
              value={formData.id_kategori}
              onChange={handleChange}
              required
            >
              <option value="" disabled>Pilih Kategori Fasilitas Umum</option>
              {kategoriList.map(k => (
                <option key={k.id_kategori} value={k.id_kategori}>
                  {k.nama_kategori}
                </option>
              ))}
            </select>
            {errors.id_kategori && <span className="error">{errors.id_kategori}</span>}
          </div>

          <div className="form-group">
            <label>Judul Laporan <span className="required">*</span></label>
            <input
              type="text"
              name="judul_laporan"
              value={formData.judul_laporan}
              onChange={handleChange}
              placeholder="Contoh: Jalan berlubang di depan SDN 01"
              required
            />
            {errors.judul_laporan && <span className="error">{errors.judul_laporan}</span>}
          </div>

          <div className="form-group">
            <label>Alamat Lokasi <span style={{color:'#94a3b8', fontSize:'12px'}}>(opsional)</span></label>
            <input
              type="text"
              name="lokasi_alamat"
              value={formData.lokasi_alamat}
              onChange={handleChange}
              placeholder="Contoh: Jl. Merdeka No.10, Kel. Sukamaju"
            />
          </div>

          <div className="form-group">
            <label>Upload Foto Kerusakan <span className="required">*</span></label>
            <input type="file" accept="image/*" onChange={handleFileChange} className="file-input" />
            {foto && <p className="file-name">📎 {foto.name}</p>}
            {errors.foto && <span className="error">{errors.foto}</span>}
          </div>

          <div className="gps-section">
            <label>Lokasi GPS <span className="required">*</span></label>
            <p style={{fontSize:'12px', color:'#64748b', marginBottom:'8px'}}>Geser peta atau klik tombol untuk mendapatkan lokasi Anda saat ini.</p>
            <button type="button" onClick={getLocation} className="gps-btn">
              <MapPin size={16} /> Ambil Lokasi Saya
            </button>
            <div style={{ height: '300px', width: '100%', marginTop: '10px', marginBottom: '10px', borderRadius: '8px', overflow: 'hidden', zIndex: 1 }}>
              <MapContainer center={mapCenter} zoom={13} style={{ height: '100%', width: '100%' }}>
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution='&copy; OpenStreetMap contributors'
                />
                <LocationPicker 
                  position={{ latitude: formData.latitude, longitude: formData.longitude }} 
                  setPosition={(pos) => setFormData({ ...formData, latitude: pos.latitude, longitude: pos.longitude })}
                />
              </MapContainer>
            </div>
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
            {errors.lokasi && (
              <span className="error"><AlertCircle size={14} /> {errors.lokasi}</span>
            )}
          </div>

          <button type="submit" className="submit-btn" disabled={loading}>
            <Send size={16} /> {loading ? 'Mengirim...' : 'Kirim Laporan'}
          </button>
        </form>
      </div>
    </div>
  );
};

export default BuatLaporan;
