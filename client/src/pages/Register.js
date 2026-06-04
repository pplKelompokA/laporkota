import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, Phone, Lock, UserPlus, Eye, EyeOff } from 'lucide-react';
import './Login.css'; // Reusing Login.css for consistency

const Register = () => {
  const [formData, setFormData] = useState({
    nama_lengkap: '',
    nomor_whatsapp: '',
    password: '',
    confirmPassword: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (formData.password !== formData.confirmPassword) {
      setError('Konfirmasi password tidak cocok.');
      setLoading(false);
      return;
    }

    // Pemetaan data ke format request backend dengan nama field lama dan baru
    const payload = {
      nama: formData.nama_lengkap,
      nomorWhatsApp: formData.nomor_whatsapp,
      password: formData.password,
      konfirmasiPassword: formData.confirmPassword,
      // Dukungan kompatibilitas legacy
      nama_lengkap: formData.nama_lengkap,
      nomor_whatsapp: formData.nomor_whatsapp,
      confirmPassword: formData.confirmPassword
    };

    try {
      const res = await fetch('http://localhost:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      let data;
      try {
        data = await res.json();
      } catch (parseErr) {
        throw new Error('Format response dari server tidak valid.');
      }

      if (res.ok && data.success) {
        setSuccess(data.message || 'Registrasi berhasil! Silakan login.');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        setError(data.message || data.error || 'Registrasi gagal.');
      }
    } catch (err) {
      console.error('Register API Error:', err);
      setError('Terjadi kesalahan koneksi. Pastikan server backend LaporKota Anda sudah berjalan di port 5000 dan terhubung ke database.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="auth-logo">LaporKota</div>
          <h1>Daftar Akun Baru</h1>
          <p>Bergabunglah untuk membantu kota kita menjadi lebih baik</p>
        </div>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success" style={{ 
          backgroundColor: '#dcfce7', 
          color: '#15803d', 
          padding: '12px', 
          borderRadius: '10px', 
          textAlign: 'center', 
          marginBottom: '25px',
          fontSize: '13px',
          fontWeight: '600'
        }}>{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="auth-group">
            <label>Nama Lengkap</label>
            <div className="auth-input-wrapper">
              <User size={18} className="auth-icon" />
              <input 
                type="text" 
                name="nama_lengkap"
                placeholder="Masukkan nama lengkap" 
                value={formData.nama_lengkap}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-group">
            <label>Nomor WhatsApp</label>
            <div className="auth-input-wrapper">
              <Phone size={18} className="auth-icon" />
              <input 
                type="text" 
                name="nomor_whatsapp"
                placeholder="08xxxxxxxxxx" 
                value={formData.nomor_whatsapp}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="auth-group">
            <label>Password</label>
            <div className="auth-input-wrapper">
              <Lock size={18} className="auth-icon" />
              <input 
                type={showPassword ? "text" : "password"} 
                name="password"
                placeholder="Buat password" 
                value={formData.password}
                onChange={handleChange}
                required
              />
              <button 
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="auth-group">
            <label>Konfirmasi Password</label>
            <div className="auth-input-wrapper">
              <Lock size={18} className="auth-icon" />
              <input 
                type={showConfirmPassword ? "text" : "password"} 
                name="confirmPassword"
                placeholder="Ulangi password" 
                value={formData.confirmPassword}
                onChange={handleChange}
                required
              />
              <button 
                type="button"
                className="password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={showConfirmPassword ? "Sembunyikan password" : "Tampilkan password"}
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? 'Mendaftar...' : <><UserPlus size={18} /> Daftar Sekarang</>}
          </button>
        </form>

        <div className="auth-footer">
          Sudah punya akun? <Link to="/login">Masuk di sini</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
