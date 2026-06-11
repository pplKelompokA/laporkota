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

const LaporanCard = ({ laporan, isPrivate }) => {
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
