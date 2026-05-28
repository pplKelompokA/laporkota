import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapPin, Calendar, Tag, ThumbsUp, ArrowLeft, ImageOff, Navigation, Share2 } from 'lucide-react';
import '../components/LaporanCard.css';

const DetailLaporanPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchDetail = async () => {
      try {
        const res = await fetch(`http://localhost:5000/api/laporan/${id}`);

        if (!res.ok) {
          if (res.status === 404) throw new Error('Laporan tidak ditemukan');
          throw new Error('Gagal mengambil data dari server');
        }

        const data = await res.json();
        setDetail(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  const handleBukaRute = () => {
    if (detail?.latitude && detail?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${detail.latitude},${detail.longitude}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleShare = async () => {
    const shareData = {
      title: `Laporan LaporKota: ${detail?.judul_laporan}`,
      text: `Mari bantu dukung penyelesaian laporan infrastruktur ini di LaporKota!`,
      url: window.location.href,
    };

    const copyToClipboard = async () => {
      try {
        await navigator.clipboard.writeText(window.location.href);
        alert('Tautan laporan berhasil disalin ke clipboard! Silakan paste (tempel) di WhatsApp atau media sosial Anda.');
      } catch (clipErr) {
        console.error('Gagal menyalin tautan:', clipErr);
        alert('Gagal menyalin tautan laporan.');
      }
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await copyToClipboard();
      }
    } catch (err) {
      if (err.name !== 'AbortError') {
        console.error('Web Share API gagal:', err);
        // Fallback langsung ke copy clipboard jika Web Share error (seperti InvalidStateError)
        await copyToClipboard();
      }
    }
  };

  if (loading) {
    return (
      <div className="empty-state">
        <p>Memuat detail laporan...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="empty-state">
        <p>❌ {error}</p>
        <button onClick={() => navigate(-1)} style={{ marginTop: '10px', padding: '8px 16px', cursor: 'pointer' }}>
          Kembali
        </button>
      </div>
    );
  }

  if (!detail) return null;

  const tanggal = new Date(detail.tanggal_laporan).toLocaleDateString('id-ID', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <button
        onClick={() => navigate(-1)}
        style={{ display: 'flex', alignItems: 'center', gap: '8px', background: 'none', border: 'none', color: '#6ca0b6', cursor: 'pointer', marginBottom: '20px', fontWeight: '600' }}
      >
        <ArrowLeft size={18} /> Kembali ke Daftar Laporan
      </button>

      <div style={{ background: 'white', padding: '24px', borderRadius: '12px', border: '1px solid #eaedf1', boxShadow: '0 2px 8px rgba(0,0,0,0.02)' }}>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' }}>
          <div>
            <h1 style={{ margin: '0 0 12px 0', fontSize: '24px', color: '#333333' }}>{detail.judul_laporan}</h1>
            <div className="laporan-meta">
              <span className={`status-badge status-${detail.status_laporan === 'in_progress' || detail.status_laporan === 'diproses' ? 'diproses' : detail.status_laporan === 'pending' || detail.status_laporan === 'menunggu' ? 'menunggu' : detail.status_laporan.toLowerCase()}`}>
                {detail.status_laporan === 'in_progress' || detail.status_laporan === 'diproses' ? 'Diproses' : detail.status_laporan === 'pending' || detail.status_laporan === 'menunggu' ? 'Menunggu' : detail.status_laporan === 'selesai' ? 'Selesai' : detail.status_laporan === 'ditolak' ? 'Ditolak' : detail.status_laporan}
              </span>
              <span className="kategori-badge">
                <Tag size={12} /> {detail.nama_kategori || 'Umum'}
              </span>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            {/* Tombol Share */}
            <button
              onClick={handleShare}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', background: 'white', border: '1px solid #eaedf1', padding: '8px 16px', borderRadius: '8px', color: '#64748b', cursor: 'pointer', fontSize: '14px', fontWeight: '600', transition: 'all 0.2s ease' }}
              onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#f8fafc'; e.currentTarget.style.color = '#333333'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
              onMouseOut={(e) => { e.currentTarget.style.backgroundColor = 'white'; e.currentTarget.style.color = '#64748b'; e.currentTarget.style.borderColor = '#eaedf1'; }}
            >
              <Share2 size={16} /> Bagikan
            </button>

            <div className="dukungan" style={{ fontSize: '16px', background: '#f5f6fa', padding: '8px 16px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ThumbsUp size={18} color="#6ca0b6" />
              <span style={{ fontWeight: 'bold', color: '#315e73' }}>{detail.jumlah_dukungan || 0} Dukungan</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: '#888888', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px', flex: 1 }}>
              <MapPin size={16} style={{ flexShrink: 0 }} />
              <span>{detail.lokasi_alamat}</span>
            </span>

            {detail.latitude && detail.longitude && (
              <button
                type="button"
                onClick={handleBukaRute}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '8px 16px',
                  backgroundColor: '#6ca0b6',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '600',
                  boxShadow: '0 2px 4px rgba(108, 160, 182, 0.2)',
                  transition: 'all 0.2s ease-in-out',
                }}
                onMouseOver={(e) => {
                  e.currentTarget.style.backgroundColor = '#588b9f';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                  e.currentTarget.style.boxShadow = '0 4px 8px rgba(108, 160, 182, 0.3)';
                }}
                onMouseOut={(e) => {
                  e.currentTarget.style.backgroundColor = '#6ca0b6';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = '0 2px 4px rgba(108, 160, 182, 0.2)';
                }}
              >
                <Navigation size={16} /> Rute ke Lokasi
              </button>
            )}
          </div>

          <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Calendar size={16} /> Dilaporkan pada {tanggal}
          </span>
        </div>

        {detail.foto ? (
          <div style={{ width: '100%', marginBottom: '24px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #eaedf1' }}>
            <img src={detail.foto} alt="Bukti Laporan" style={{ width: '100%', height: 'auto', display: 'block', maxHeight: '400px', objectFit: 'cover' }} />
          </div>
        ) : (
          <div style={{ width: '100%', height: '200px', backgroundColor: '#f9fafb', border: '1px solid #eaedf1', borderRadius: '8px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: '#9ca3af', marginBottom: '24px' }}>
            <ImageOff size={32} style={{ marginBottom: '8px', color: '#cbd5e1' }} />
            <span style={{ fontSize: '14px', fontWeight: '500' }}>Tidak ada foto bukti yang ditambahkan pada laporan ini.</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default DetailLaporanPage;