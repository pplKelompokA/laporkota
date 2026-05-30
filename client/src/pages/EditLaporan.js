import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Save, X, Info } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import './EditLaporan.css';

const EditLaporan = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const [deskripsi, setDeskripsi] = useState('');
  const [laporan, setLaporan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/laporan/${id}`);
        if (!res.ok) throw new Error('Laporan tidak ditemukan');
        const data = await res.json();
        
        const statusLower = data.status ? data.status.toLowerCase().replace(/_/g, ' ') : '';
        const allowedStatuses = ['menunggu', 'belum diverifikasi'];
        if (!allowedStatuses.includes(statusLower)) {
          setError('Laporan ini tidak dapat diedit karena sudah diverifikasi.');
        } else {
          setLaporan(data);
          setDeskripsi(data.deskripsi);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!deskripsi.trim()) {
      alert('Deskripsi tidak boleh kosong!');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch(`http://localhost:5000/api/laporan/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ deskripsi }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Gagal memperbarui laporan');
      }

      alert('Berhasil memperbarui deskripsi laporan!');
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
          <h1 className="edit-title-v2">Edit Deskripsi Laporan</h1>
          <p className="edit-subtitle-v2">Laporan #{id}</p>
        </div>

        <form onSubmit={handleSubmit} className="edit-form-v2">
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
