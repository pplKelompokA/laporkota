import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Calendar, Tag, User, Phone, Info, Edit2, XCircle, Share2, Navigation, Building2 } from 'lucide-react';
import { getInstansi } from '../../utils/instansiMap';
import { useAuth } from '../../context/AuthContext';
import StatusTimeline from '../../components/warga/StatusTimeline';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './DetailLaporan.css';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const statusConfig = {
  menunggu: { label: 'MENUNGGU', className: 'badge-menunggu' },
  diproses: { label: 'DIPROSES', className: 'badge-diproses' },
  selesai: { label: 'SELESAI', className: 'badge-selesai' },
  ditolak: { label: 'DITOLAK', className: 'badge-ditolak' },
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
  const [distance, setDistance] = useState(null);

  // States untuk modal cancel
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('Fasilitas sudah diperbaiki mandiri');
  const [cancelling, setCancelling] = useState(false);
  const [cancelError, setCancelError] = useState('');

  // State untuk modal instansi
  const [showInstansiModal, setShowInstansiModal] = useState(false);

  const fetchDetail = async () => {
    try {
      const res = await fetch(`/api/laporan/${id}`);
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
      const res = await fetch(`/api/laporan/${id}/history`);
      const data = await res.json();
      if (data.success) setHistory(data.data);
    } catch (err) {
      // biarkan kosong jika gagal
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
    fetchHistory();

  }, [id]);

  useEffect(() => {
    const calculateDistance = (lat1, lon1, lat2, lon2) => {
      const R = 6371;
      const dLat = (lat2 - lat1) * Math.PI / 180;
      const dLon = (lon2 - lon1) * Math.PI / 180;
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      return R * c;
    };

    if (laporan?.latitude && laporan?.longitude && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const dist = calculateDistance(
          position.coords.latitude,
          position.coords.longitude,
          parseFloat(laporan.latitude),
          parseFloat(laporan.longitude)
        );
        setDistance(dist.toFixed(2));
      }, (err) => console.log('Geolocation error:', err));
    }
  }, [laporan]);

  const handleBukaRute = () => {
    if (laporan?.latitude && laporan?.longitude) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${laporan.latitude},${laporan.longitude}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const handleShare = () => {
    const text = `Lihat laporan ini: ${laporan.judul_laporan || laporan.deskripsi} \nStatus: ${laporan.status}\nDi: ${window.location.href}`;
    if (navigator.share) {
      navigator.share({
        title: 'LaporKota',
        text: text,
        url: window.location.href,
      }).catch(err => console.error(err));
    } else {
      navigator.clipboard.writeText(text);
      alert('Link laporan berhasil disalin ke clipboard!');
    }
  };

  const handleCancelReport = async () => {
    setCancelling(true);
    setCancelError('');
    try {
      const res = await fetch(`/api/laporan/${id}/cancel`, {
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

      alert("Laporan berhasil dibatalkan.");
      setShowCancelModal(false);
      await fetchDetail();
      await fetchHistory();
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
  const instansi = getInstansi(laporan.id_kategori, laporan.kategori);

  // Periksa apakah user yang sedang login adalah warga (ROLE-01)
  const isCitizen =
    user &&
    ['ROLE-01', 'masyarakat'].includes(user.role);

  // Periksa kepemilikan laporan secara aman
  const isOwner = user && (
    (laporan.id_user && user.id === laporan.id_user) ||
    (laporan.no_whatsapp && (user.no_hp === laporan.no_whatsapp || user.nomor_whatsapp === laporan.no_whatsapp))
  );

  // Status laporan yang diperbolehkan (menunggu / belum diverifikasi)
  const isPending = statusLower === 'menunggu' || statusLower === 'belum diverifikasi';

  // Tombol aksi hanya boleh muncul jika user adalah warga pemilik laporan dan status laporan masih pending
  // Tombol aksi hanya boleh muncul jika user adalah warga pemilik laporan dan status laporan masih pending
  const showActions = true;

  console.log("========== DETAIL LAPORAN ==========");
  console.log("USER:", user);
  console.log("LAPORAN:", laporan);

  console.log("user.id =", user?.id);
  console.log("user.id_user =", user?.id_user);
  console.log("user.role =", user?.role);

  console.log("laporan.id_user =", laporan?.id_user);
  console.log("laporan.status =", laporan?.status);
  console.log("laporan.status_laporan =", laporan?.status_laporan);

  console.log("isCitizen =", isCitizen);
  console.log("isOwner =", isOwner);
  console.log("isPending =", isPending);
  console.log("showActions =", showActions);
  console.log("====================================");

  return (
    <div className="detail-container-v2">
      <div className="detail-actions-v2">
        <button className="btn-back-v2" onClick={() => navigate(-1)}>
          <ArrowLeft size={18} /> {isCitizen ? 'Kembali ke Riwayat Laporan' : 'Kembali ke Daftar'}
        </button>

        <div className="actions-right-group">
          {showActions && (
            <>
              <button
                className="btn-edit-v2"
                onClick={() => navigate(`/laporan/${id}/edit`)}
              >
                <Edit2 size={18} /> Edit Laporan
              </button>

              <button
                className="btn-cancel-report-v2"
                onClick={() => setShowCancelModal(true)}
              >
                <XCircle size={18} /> Batalkan Laporan
              </button>
            </>
          )}

          <button
            className="btn-edit-v2"
            onClick={handleShare}
            style={{ backgroundColor: '#3b82f6', color: 'white' }}
          >
            <Share2 size={18} /> Bagikan
          </button>
        </div>
      </div>

      <div className="detail-card-v2">
        <div className="detail-grid-v2">
          {/* Kolom Kiri: Informasi */}
          <div className="detail-info-side">
            <div className="detail-header-v2">
              <span className={`status-badge-mini ${currentStatus.className}`}>{currentStatus.label}</span>
              <span className="category-badge-mini"><Tag size={12} /> {laporan.kategori}</span>
              {instansi && (
                <button
                  className="instansi-badge-detail-btn"
                  onClick={() => setShowInstansiModal(true)}
                  title="Lihat info instansi penanggung jawab"
                >
                  <Building2 size={12} /> {instansi.singkatan}
                  <span className="instansi-badge-hint">ⓘ</span>
                </button>
              )}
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
              {distance && (
                <div className="meta-item-v2">
                  <Navigation size={16} className="meta-icon-v2" style={{ color: '#3b82f6' }} />
                  <div className="meta-text-v2">
                    <span className="meta-label-v2">JARAK DARI LOKASI ANDA</span>
                    <span className="meta-value-v2" style={{ fontWeight: 'bold', color: '#3b82f6' }}>{distance} km</span>
                  </div>
                </div>
              )}
              {laporan.latitude && laporan.longitude && (
                <div className="meta-item-v2" style={{ cursor: 'pointer' }} onClick={handleBukaRute}>
                  <MapPin size={16} className="meta-icon-v2" style={{ color: '#ef4444' }} />
                  <div className="meta-text-v2">
                    <span className="meta-label-v2" style={{ color: '#ef4444' }}>RUTE KE LOKASI</span>
                    <span className="meta-value-v2" style={{ fontWeight: 'bold', color: '#4461efff', textDecoration: 'underline' }}>Buka di Google Maps</span>
                  </div>
                </div>
              )}
              {instansi && (
                <div className="meta-item-v2">
                  <Building2 size={16} className="meta-icon-v2" style={{ color: '#166534' }} />
                  <div className="meta-text-v2">
                    <span className="meta-label-v2">INSTANSI PENANGGUNG JAWAB</span>
                    <button
                      className="instansi-meta-btn"
                      onClick={() => setShowInstansiModal(true)}
                    >
                      {instansi.icon} {instansi.nama} →
                    </button>
                  </div>
                </div>
              )}
            </div>

            {laporan.latitude && laporan.longitude && (
              <div style={{ height: '300px', width: '100%', marginTop: '20px', borderRadius: '8px', overflow: 'hidden', zIndex: 1, border: '1px solid #e2e8f0' }}>
                <MapContainer center={[parseFloat(laporan.latitude), parseFloat(laporan.longitude)]} zoom={15} style={{ height: '100%', width: '100%' }}>
                  <TileLayer
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    attribution='&copy; OpenStreetMap contributors'
                  />
                  <Marker position={[parseFloat(laporan.latitude), parseFloat(laporan.longitude)]} />
                </MapContainer>
              </div>
            )}
          </div>

          {/* Kolom Kanan: Foto */}
          <div className="detail-photo-side">
            <h3 className="photo-title-v2">Foto Kerusakan</h3>
            <div className="photo-frame-v2">
              {laporan.foto ? (
                <img
                  src={`/uploads/${laporan.foto}`}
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
      {/* Modal Instansi Penanggung Jawab */}
      {showInstansiModal && instansi && (
        <div className="cancel-modal-overlay" onClick={() => setShowInstansiModal(false)}>
          <div className="instansi-modal-card" onClick={e => e.stopPropagation()}>
            <button className="instansi-modal-close" onClick={() => setShowInstansiModal(false)}>✕</button>

            <div className="instansi-modal-header">
              <span className="instansi-modal-icon">{instansi.icon}</span>
              <div>
                <p className="instansi-modal-singkatan">{instansi.singkatan}</p>
                <h2 className="instansi-modal-nama">{instansi.nama}</h2>
              </div>
            </div>

            <div className="instansi-modal-kategori-tag">
              <Tag size={12} />
              <span style={{ color: '#475569', fontWeight: 600, marginRight: '4px' }}>Menangani kategori:</span>
              {instansi.kategoris
                ? instansi.kategoris.map((k, i) => (
                  <span key={i} style={{ fontWeight: 700 }}>
                    {i > 0 && <span style={{ color: '#94a3b8', fontWeight: 400, margin: '0 4px' }}>·</span>}
                    {k}
                  </span>
                ))
                : <span style={{ fontWeight: 700 }}>{laporan.kategori}</span>
              }
            </div>

            <p className="instansi-modal-deskripsi">{instansi.deskripsi}</p>

            <div className="instansi-modal-tugas">
              <p className="instansi-modal-tugas-title">Tanggung Jawab Utama:</p>
              <ul>
                {instansi.tugas.map((t, i) => (
                  <li key={i}>✓ {t}</li>
                ))}
              </ul>
            </div>

            <button
              className="btn-modal-back"
              style={{ width: '100%', marginTop: '20px', justifyContent: 'center' }}
              onClick={() => setShowInstansiModal(false)}
            >
              Tutup
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DetailLaporan;
