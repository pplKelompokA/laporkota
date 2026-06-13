<<<<<<< HEAD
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
=======
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Tag } from 'lucide-react';
import './LaporanCard.css';

const statusConfig = {
  menunggu: { label: 'MENUNGGU', className: 'badge-menunggu' },
  diproses: { label: 'DIPROSES', className: 'badge-diproses' },
  selesai:  { label: 'SELESAI',  className: 'badge-selesai'  },
  ditolak:  { label: 'DITOLAK',  className: 'badge-ditolak'  },
  dibatalkan: { label: 'DIBATALKAN', className: 'badge-dibatalkan' }
};

const LaporanCard = ({ laporan, isPrivate, distanceKm }) => {
  const navigate = useNavigate();
  const {
    id_laporan,
    nama_pelapor,
    kategori,
    deskripsi,
    status,
    created_at,
    latitude,
    longitude
  } = laporan;

  const statusKey = status ? status.toLowerCase() : '';
  const currentStatus = statusConfig[statusKey] || { label: status ? status.toUpperCase() : '', className: '' };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="report-item-card">
      <div className="report-card-main">
        <div className="report-card-header">
          <span className="report-id-text">{id_laporan}</span>
          <span className={`status-badge-mini ${currentStatus.className}`}>{currentStatus.label}</span>
          <span className="category-badge-mini">
            <Tag size={12} /> {kategori}
          </span>
        </div>

        <h3 className="report-card-title">{deskripsi}</h3>

        <div className="report-card-details">
          <div className="detail-row">
            <MapPin size={14} className="detail-icon" />
            <span>GPS: {latitude}, {longitude}</span>
          </div>
          <div className="detail-row">
            <Calendar size={14} className="detail-icon" />
            <span>{formatDate(created_at)}</span>
          </div>
          {distanceKm != null && (
            <div className="detail-row">
              <span className="distance-badge">
                📍 {distanceKm < 1
                  ? `${Math.round(distanceKm * 1000)} m dari lokasi Anda`
                  : `${distanceKm.toFixed(1)} km dari lokasi Anda`
                }
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="report-card-side" style={isPrivate ? { justifyContent: 'center' } : {}}>
        {!isPrivate && <span className="reporter-name">Pelapor: {nama_pelapor}</span>}
        <button 
          className="btn-detail-mini" 
          onClick={() => navigate(`/laporan/${id_laporan}`)}
        >
          Lihat Detail
        </button>
      </div>
    </div>
  );
};

export default LaporanCard;
>>>>>>> df9ffc7bef48a9b4628e8f0f63e89f3ab49069d8
