import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Tag, User, Phone, Info, Edit2, XCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import StatusTimeline from '../components/StatusTimeline';
import './DetailLaporan.css';

const statusConfig = {
  menunggu: { label: 'MENUNGGU',    className: 'badge-menunggu' },
  diproses: { label: 'DIPROSES',    className: 'badge-diproses' },
  selesai:  { label: 'SELESAI',     className: 'badge-selesai'  },
  ditolak:  { label: 'DITOLAK',     className: 'badge-ditolak'  },
  dibatalkan: { label: 'DIBATALKAN', className: 'badge-dibatalkan' }
};

const DetailLaporan = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, token } = useAuth();
  const [laporan, setLaporan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  // States untuk modal cancel
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Fasilitas sudah diperbaiki mandiri');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/laporan/${id}`);
        if (!res.ok) throw new Error('Laporan tidak ditemukan');
        const data = await res.json();
        setLaporan(data.data || data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    const fetchHistory = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/laporan/${id}/history`);
        const data = await res.json();
        if (data.success) setHistory(data.data);
      } catch (err) {
        // biarkan kosong jika gagal
      } finally {
        setHistoryLoading(false);
      }
    };

    fetchDetail();
    fetchHistory();
  }, [id]);

  const handleCancelReport = async () => {
    setCancelling(true);
    setCancelError('');
    try {
      const res = await fetch(`http://localhost:5000/api/laporan/${id}/cancel`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ alasan: cancelReason })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Gagal membatalkan laporan.');
      }
      
      // Update state secara lokal agar UI terupdate tanpa reload manual
      setLaporan(prev => ({
        ...prev,
        status: 'dibatalkan',
        alasan_pembatalan: cancelReason
      }));
      setShowCancelModal(false);
      alert("Laporan berhasil dibatalkan.");
    } catch (err) {
      setCancelError(err.message);
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <div className="detail-container-v2"><p>Memuat detail laporan...</p></div>;
  if (error) return <div className="detail-container-v2"><p>⚠️ Error: {error}</p></div>;
  if (!laporan) return null;

  const statusLower = laporan.status ? laporan.status.toLowerCase().replace(/_/g, ' ') : '';
  const statusKey = laporan.status ? laporan.status.toLowerCase() : '';
  const currentStatus = statusConfig[statusKey] || { label: laporan.status ? laporan.status.toUpperCase() : '', className: '' };
  const isOwner = user && user.nomor_whatsapp === laporan.no_whatsapp;
  
  // Status yang boleh dibatalkan: 'menunggu', 'belum_diverifikasi', 'menunggu_verifikasi'
  const isCancellable = statusLower === 'menunggu' || 
    statusLower === 'belum diverifikasi' || 
    statusLower === 'menunggu verifikasi';

  return (
    <div className="detail-container-v2">
      <div className="detail-actions-v2">
        <button className="btn-back-v2" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Kembali ke Daftar
        </button>
        
        <div className="actions-right-group">
          {(statusLower === 'menunggu' || statusLower === 'belum diverifikasi') && (
            <button 
              className="btn-edit-v2" 
              onClick={() => navigate(`/laporan/${id}/edit`)}
            >
              <Edit2 size={18} /> Edit Laporan
            </button>
          )}

          {isCancellable && (
            <button 
              className="btn-cancel-report-v2" 
              onClick={() => setShowCancelModal(true)}
            >
              <XCircle size={18} /> Batalkan Laporan
            </button>
          )}
        </div>
      </div>

      <div className="detail-card-v2">
        <div className="detail-grid-v2">
          {/* Kolom Kiri: Informasi */}
          <div className="detail-info-side">
            <div className="detail-header-v2">
              <span className={`status-badge-mini ${currentStatus.className}`}>{currentStatus.label}</span>
              <span className="category-badge-mini"><Tag size={12} /> {laporan.kategori}</span>
            </div>

            <h1 className="detail-title-v2">Laporan #{laporan.id_laporan}</h1>
            
            <div className="info-section-v2">
              <div className="section-head-v2">
                <Info size={16} /> <span>Deskripsi Keluhan</span>
              </div>
              <p className="description-text-v2">{laporan.deskripsi}</p>
            </div>

            {laporan.status === 'dibatalkan' && laporan.alasan_pembatalan && (
              <div className="info-section-v2 cancel-reason-box">
                <div className="section-head-v2 text-danger">
                  <XCircle size={16} /> <span>Alasan Pembatalan</span>
                </div>
                <p className="description-text-v2 reason-text-danger">{laporan.alasan_pembatalan}</p>
              </div>
            )}

            <div className="info-meta-v2">
              <div className="meta-item-v2">
                <User size={16} className="meta-icon-v2" />
                <div className="meta-text-v2">
                  <span className="meta-label-v2">PELAPOR</span>
                  <span className="meta-value-v2">{laporan.nama_pelapor}</span>
                </div>
              </div>
              <div className="meta-item-v2">
                <Phone size={16} className="meta-icon-v2" />
                <div className="meta-text-v2">
                  <span className="meta-label-v2">WHATSAPP</span>
                  <span className="meta-value-v2">{laporan.no_whatsapp}</span>
                </div>
              </div>
              <div className="meta-item-v2">
                <Calendar size={16} className="meta-icon-v2" />
                <div className="meta-text-v2">
                  <span className="meta-label-v2">TANGGAL</span>
                  <span className="meta-value-v2">{new Date(laporan.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                </div>
              </div>
              <div className="meta-item-v2">
                <MapPin size={16} className="meta-icon-v2" />
                <div className="meta-text-v2">
                  <span className="meta-label-v2">GPS</span>
                  <span className="meta-value-v2">{laporan.latitude}, {laporan.longitude}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Foto */}
          <div className="detail-photo-side">
            <h3 className="photo-title-v2">Foto Kerusakan</h3>
            <div className="photo-frame-v2">
              {laporan.foto ? (
                <img 
                  src={`http://localhost:5000/uploads/${laporan.foto}`} 
                  alt="Foto Kerusakan" 
                  className="img-detail-v2" 
                />
              ) : (
                <div className="no-photo-v2">Tidak ada foto dilampirkan</div>
              )}
            </div>

            {/* Timeline Riwayat Status */}
            {historyLoading ? (
              <p className="timeline-loading">Memuat riwayat status...</p>
            ) : (
              <StatusTimeline
                history={history}
                tanggalDibuat={laporan.tanggal_laporan || laporan.created_at}
              />
            )}
          </div>
        </div>
      </div>
      </div>

      {/* Modal Konfirmasi Pembatalan */}
      {showCancelModal && (
        <div className="cancel-modal-overlay">
          <div className="cancel-modal-card">
            <div className="cancel-modal-header">
              <XCircle size={36} className="cancel-warning-icon" />
              <h2>Konfirmasi Pembatalan</h2>
            </div>
            
            <div className="cancel-modal-body">
              <p className="cancel-modal-prompt">Apakah Anda yakin ingin membatalkan laporan ini karena fasilitas sudah diperbaiki mandiri?</p>
              
              <div className="cancel-reason-input-group">
                <label htmlFor="cancel-reason">Alasan Pembatalan:</label>
                <textarea
                  id="cancel-reason"
                  rows="3"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Contoh: Fasilitas sudah diperbaiki mandiri"
                  required
                />
              </div>

              {cancelError && <div className="modal-error-message">⚠️ {cancelError}</div>}
            </div>

            <div className="cancel-modal-footer">
              <button 
                className="btn-modal-back" 
                onClick={() => {
                  setShowCancelModal(false);
                  setCancelError('');
                }}
                disabled={cancelling}
              >
                Kembali
              </button>
              <button 
                className="btn-modal-confirm" 
                onClick={handleCancelReport}
                disabled={cancelling}
              >
                {cancelling ? 'Membatalkan...' : 'Ya, Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetailLaporan;
