import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Tag, User, Phone, Info, Edit2 } from 'lucide-react';
import './DetailLaporan.css';

const statusConfig = {
  menunggu: { label: 'MENUNGGU',  className: 'badge-menunggu' },
  diproses: { label: 'DIPROSES',  className: 'badge-diproses' },
  selesai:  { label: 'SELESAI',   className: 'badge-selesai'  },
  ditolak:  { label: 'DITOLAK',   className: 'badge-ditolak'  },
};

const DetailLaporan = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [laporan, setLaporan] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/laporan/${id}`);
        if (!res.ok) throw new Error('Laporan tidak ditemukan');
        const data = await res.json();
        setLaporan(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };
    fetchDetail();
  }, [id]);

  if (loading) return <div className="detail-container-v2"><p>Memuat detail laporan...</p></div>;
  if (error) return <div className="detail-container-v2"><p>⚠️ Error: {error}</p></div>;
  if (!laporan) return null;

  const currentStatus = statusConfig[laporan.status] || { label: laporan.status.toUpperCase(), className: '' };

  return (
    <div className="detail-container-v2">
      <div className="detail-actions-v2">
        <button className="btn-back-v2" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> Kembali ke Daftar
        </button>
        
        {laporan.status === 'menunggu' && (
          <button 
            className="btn-edit-v2" 
            onClick={() => navigate(`/laporan/${id}/edit`)}
          >
            <Edit2 size={18} /> Edit Laporan
          </button>
        )}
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default DetailLaporan;
