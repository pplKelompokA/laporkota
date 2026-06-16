import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, X, Info } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import './EditLaporan.css';

const EditLaporan = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [judulLaporan, setJudulLaporan] = useState('');
  const [deskripsi, setDeskripsi] = useState('');

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`/api/laporan/${id}`);
        if (!res.ok) throw new Error('Laporan tidak ditemukan');
        const json = await res.json();
        const data = json.data || json;
        
        const statusLower = data.status ? data.status.toLowerCase().replace(/_/g, ' ') : '';
        const allowedStatuses = ['menunggu', 'belum diverifikasi'];
        
        const isOwner = user && (
          (data.id_user && (user.id === data.id_user || user.id_user === data.id_user)) ||
          (data.no_whatsapp && (user.no_hp === data.no_whatsapp || user.nomor_whatsapp === data.no_whatsapp))
        );
        const isCitizen = user && ['ROLE-01', 'masyarakat'].includes(user.role);

        if (!isCitizen) {
          setError('Akses ditolak. Hanya warga yang dapat mengedit laporan.');
        } else if (!isOwner) {
          setError('Akses ditolak. Anda bukan pemilik laporan ini.');
        } else if (!allowedStatuses.includes(statusLower)) {
          setError('Laporan ini tidak dapat diedit karena sudah diverifikasi.');
        } else {
          setJudulLaporan(data.judul_laporan || '');
          setDeskripsi(data.deskripsi || '');
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    if (user) {
      fetchDetail();
    }
  }, [id, user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!judulLaporan.trim()) {
      alert('Judul laporan tidak boleh kosong!');
      return;
    }
    if (!deskripsi.trim()) {
      alert('Deskripsi tidak boleh kosong!');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`/api/laporan/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ judul_laporan: judulLaporan, deskripsi }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Gagal memperbarui laporan');
      }

      alert('Berhasil memperbarui laporan!');
      navigate(`/laporan/${id}`);
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="edit-container-v2"><p>Memuat data laporan...</p></div>;
  
  if (error) {
    return (
      <div className="edit-container-v2">
        <div className="error-card-v2">
          <Info size={40} className="error-icon-v2" />
          <h2>Gagal Mengedit</h2>
          <p>{error}</p>
          <button className="btn-back-error-v2" onClick={() => navigate(`/laporan/${id}`)}>
            Kembali ke Detail
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="edit-container-v2">
      <button className="btn-back-v2" onClick={() => navigate(-1)}>
        <ArrowLeft size={18} /> Batal dan Kembali
      </button>

      <div className="edit-card-v2">
        <div className="edit-header-v2">
          <h1 className="edit-title-v2">Edit Laporan</h1>
          <p className="edit-subtitle-v2">Laporan #{id}</p>
        </div>

        <form onSubmit={handleSubmit} className="edit-form-v2">
          <div className="form-group-v2">
            <label htmlFor="judul_laporan" className="form-label-v2">
              Judul Laporan Baru
            </label>
            <input
              type="text"
              id="judul_laporan"
              className="form-input-v2"
              value={judulLaporan}
              onChange={(e) => setJudulLaporan(e.target.value)}
              placeholder="Masukkan judul laporan baru..."
              required
            />
          </div>

          <div className="form-group-v2">
            <label htmlFor="deskripsi" className="form-label-v2">
              Deskripsi Keluhan Baru
            </label>
            <textarea
              id="deskripsi"
              className="form-textarea-v2"
              value={deskripsi}
              onChange={(e) => setDeskripsi(e.target.value)}
              placeholder="Jelaskan kembali keluhan Anda dengan lebih detail..."
              rows="8"
              required
            ></textarea>
            <p className="form-hint-v2">
              Pastikan deskripsi jelas agar memudahkan petugas dalam verifikasi.
            </p>
          </div>

          <div className="form-actions-v2">
            <button 
              type="button" 
              className="btn-cancel-v2" 
              onClick={() => navigate(`/laporan/${id}`)}
              disabled={submitting}
            >
              <X size={18} /> Batal
            </button>
            <button 
              type="submit" 
              className="btn-save-v2" 
              disabled={submitting}
            >
              <Save size={18} /> {submitting ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditLaporan;
