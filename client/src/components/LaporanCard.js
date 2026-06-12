import React, { useState } from 'react';
import { MapPin, ThumbsUp, Calendar, Tag, Navigation } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './LaporanCard.css';
import KomentarSection from './KomentarSection';

const statusConfig = {
  menunggu: { label: 'Menunggu', className: 'status-menunggu' },
  diproses: { label: 'Diproses', className: 'status-diproses' },
  selesai: { label: 'Selesai', className: 'status-selesai' },
  ditolak: { label: 'Ditolak', className: 'status-ditolak' },
};

const LaporanCard = ({ laporan, distance }) => {
  const navigate = useNavigate();

  const {
    id_laporan,
    judul_laporan,
    lokasi_alamat,
    status_laporan,
    nama_kategori,
    tanggal_laporan,
    jumlah_dukungan,
  } = laporan;

  const [liked, setLiked] = useState(false);
  const [count, setCount] = useState(jumlah_dukungan || 0);
  const [showKomentar, setShowKomentar] = useState(false);

  const handleCardClick = () => {
    navigate(`/laporan/${id_laporan}`);
  };

  const handleVote = async (e) => {
    e.stopPropagation();

    try {
      const res = await axios.post(
        `http://localhost:5000/api/laporan/${id_laporan}/vote`,
        {},
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );

      if (res.data.message === 'Voted') {
        setLiked(true);
        setCount((prev) => prev + 1);
      } else {
        setLiked(false);
        setCount((prev) => prev - 1);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleKomentar = (e) => {
    e.stopPropagation();
    setShowKomentar(!showKomentar);
  };
  console.log("LaporanCard aktif");
  return (
  <div
    className="laporan-card"
    onClick={handleCardClick}
    style={{ cursor: 'pointer', position: 'relative', zIndex: 1 }}
  >
    {/* HEADER */}
    <div className="laporan-card-top">
      <div className="laporan-meta">
        <span className={`status-badge ${statusConfig[status_laporan]?.className}`}>
          {statusConfig[status_laporan]?.label}
        </span>

        <span className="kategori-badge">
          <Tag size={12} /> {nama_kategori}
        </span>
      </div>

      {/* LIKE */}
      <div
        className="dukungan"
        onClick={(e) => {
          e.stopPropagation();
          handleVote(e);
        }}
        style={{ zIndex: 10, position: 'relative' }}
      >
        <ThumbsUp
          size={14}
          color={liked ? '#2563eb' : '#374151'}
          fill={liked ? '#2563eb' : 'none'}
        />
        <span>{count}</span>
      </div>
    </div>

    {/* TITLE */}
    <h3 className="laporan-judul">{judul_laporan}</h3>

    {/* INFO */}
    <div className="laporan-info">
      <span>
        <MapPin size={14} /> {lokasi_alamat}
      </span>

      {distance !== null && (
        <span>
          <Navigation size={12} /> ~{distance.toFixed(1)} km
        </span>
      )}

      <span>
        <Calendar size={14} />{' '}
        {new Date(tanggal_laporan).toLocaleDateString('id-ID')}
      </span>
    </div>

    {/* FOOTER */}
    <div
      className="laporan-card-footer"
      style={{ display: 'flex', gap: '10px', marginTop: '10px' }}
    >
      <button
        className="detail-btn"
        onClick={(e) => {
          e.stopPropagation();
          navigate(`/laporan/${id_laporan}`);
        }}
      >
        Lihat Detail
      </button>

      <button
        className="detail-btn"
        onClick={(e) => {
          e.stopPropagation();
          toggleKomentar(e);
        }}
      >
        {showKomentar ? 'Tutup Komentar' : 'Komentar'}
      </button>
    </div>

    {/* KOMENTAR */}
    {showKomentar && (
      <div
        style={{ marginTop: 10 }}
        onClick={(e) => e.stopPropagation()}
      >
        <KomentarSection id_laporan={id_laporan} />
      </div>
    )}
  </div>
);
};

export default LaporanCard;