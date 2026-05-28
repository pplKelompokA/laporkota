import React from 'react';
import { MapPin, ThumbsUp, Calendar, Tag, Navigation } from 'lucide-react';
import './LaporanCard.css';

const statusConfig = {
  pending:     { label: 'Menunggu',  className: 'status-menunggu' },
  menunggu:    { label: 'Menunggu',  className: 'status-menunggu' },
  in_progress: { label: 'Diproses',  className: 'status-diproses' },
  diproses:    { label: 'Diproses',  className: 'status-diproses' },
  selesai:     { label: 'Selesai',   className: 'status-selesai'  },
  ditolak:     { label: 'Ditolak',   className: 'status-ditolak'  },
};

const LaporanCard = ({ laporan, distance }) => {
  const {
    judul_laporan,
    lokasi_alamat,
    status_laporan,
    nama_kategori,
    tanggal_laporan,
    jumlah_dukungan,
  } = laporan;

  const status = statusConfig[status_laporan] || { label: status_laporan, className: '' };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div className="laporan-card">
      <div className="laporan-card-top">
        <div className="laporan-meta">
          <span className={`status-badge ${status.className}`}>{status.label}</span>
          <span className="kategori-badge">
            <Tag size={12} /> {nama_kategori}
          </span>
        </div>
        <div className="dukungan">
          <ThumbsUp size={14} />
          <span>{jumlah_dukungan}</span>
        </div>
      </div>

      <h3 className="laporan-judul">{judul_laporan}</h3>

      <div className="laporan-info">
        <span className="laporan-lokasi">
          <MapPin size={14} /> {lokasi_alamat}
        </span>
        {distance !== null && distance !== undefined && (
          <span className="laporan-jarak">
            <Navigation size={12} /> ~{distance < 1 ? `${Math.round(distance * 1000)} m` : `${distance.toFixed(1)} km`} dari lokasi kamu
          </span>
        )}
        <span className="laporan-tanggal">
          <Calendar size={14} /> {formatDate(tanggal_laporan)}
        </span>
      </div>

      <div className="laporan-card-footer">
        <button className="detail-btn">Lihat Detail</button>
      </div>
    </div>
  );
};

export default LaporanCard;
