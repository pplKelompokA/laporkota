import React, { useState } from 'react';
import { Bookmark, Calendar, MapPin, MessageCircle, Navigation, Tag, ThumbsUp } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import KomentarSection from '../../components/warga/KomentarSection';
import './LaporanCard.css';

const statusConfig = {
  menunggu: 'status-menunggu',
  valid: 'status-valid',
  diproses: 'status-diproses',
  selesai: 'status-selesai',
  ditolak: 'status-ditolak',
  invalid: 'status-ditolak',
  dibatalkan: 'status-ditolak',
};

const LaporanCard = ({ laporan, distance, distanceKm }) => {
  const navigate = useNavigate();
  const id = laporan.id_laporan;
  const status = (laporan.status_laporan || laporan.status || 'menunggu').toLowerCase();
  const title = laporan.judul_laporan || laporan.judul || laporan.deskripsi || 'Laporan warga';
  const category = laporan.nama_kategori || laporan.kategori || 'Umum';
  const location = laporan.lokasi_alamat || `${laporan.latitude || '-'}, ${laporan.longitude || '-'}`;
  const reportDate = laporan.tanggal_laporan || laporan.created_at;
  const calculatedDistance = distance ?? distanceKm;

  const [liked, setLiked] = useState(Boolean(Number(laporan.didukung_oleh_saya)));
  const [voteCount, setVoteCount] = useState(Number(laporan.jumlah_dukungan || 0));
  const [bookmarked, setBookmarked] = useState(Boolean(Number(laporan.disimpan_oleh_saya)));
  const [showKomentar, setShowKomentar] = useState(false);
  const [busyAction, setBusyAction] = useState('');
  const [message, setMessage] = useState('');

  const authHeaders = { Authorization: `Bearer ${localStorage.getItem('token')}` };

  const runToggle = async (action) => {
    setBusyAction(action);
    setMessage('');
    try {
      const response = await axios.post(`/api/laporan/${id}/${action}`, {}, { headers: authHeaders });
      const data = response.data.data;
      if (action === 'vote') {
        setLiked(data.active);
        setVoteCount(data.total);
      } else {
        setBookmarked(data.active);
      }
      setMessage(response.data.message);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Aksi gagal diproses. Silakan login kembali.');
    } finally {
      setBusyAction('');
    }
  };

  return (
    <article className="laporan-card" onClick={() => navigate(`/laporan/${id}`)}>
      <div className="laporan-card-top">
        <div className="laporan-meta">
          <span className={`status-badge ${statusConfig[status] || ''}`}>{status.toUpperCase()}</span>
          <span className="kategori-badge"><Tag size={12} /> {category}</span>
        </div>
        <button
          type="button"
          className={`icon-action ${bookmarked ? 'active' : ''}`}
          aria-label={bookmarked ? 'Hapus bookmark' : 'Simpan laporan'}
          disabled={busyAction === 'bookmark'}
          onClick={(event) => { event.stopPropagation(); runToggle('bookmark'); }}
        >
          <Bookmark size={18} fill={bookmarked ? 'currentColor' : 'none'} />
        </button>
      </div>

      <h3 className="laporan-judul">{title}</h3>
      <div className="laporan-info">
        <span><MapPin size={14} /> {location}</span>
        {calculatedDistance != null && <span><Navigation size={13} /> {calculatedDistance.toFixed(1)} km</span>}
        {reportDate && <span><Calendar size={14} /> {new Date(reportDate).toLocaleDateString('id-ID')}</span>}
      </div>

      <div className="laporan-actions" onClick={(event) => event.stopPropagation()}>
        <button
          type="button"
          className={`interaction-button ${liked ? 'active' : ''}`}
          disabled={busyAction === 'vote'}
          onClick={() => runToggle('vote')}
        >
          <ThumbsUp size={16} fill={liked ? 'currentColor' : 'none'} /> {voteCount} Dukungan
        </button>
        <button type="button" className="interaction-button" onClick={() => setShowKomentar((value) => !value)}>
          <MessageCircle size={16} /> {showKomentar ? 'Tutup diskusi' : 'Diskusi'}
        </button>
        <button type="button" className="detail-btn" onClick={() => navigate(`/laporan/${id}`)}>Lihat Detail</button>
      </div>

      {message && <p className="interaction-message" onClick={(event) => event.stopPropagation()}>{message}</p>}
      {showKomentar && (
        <div className="komentar-wrapper" onClick={(event) => event.stopPropagation()}>
          <KomentarSection id_laporan={id} />
        </div>
      )}
    </article>
  );
};

export default LaporanCard;
