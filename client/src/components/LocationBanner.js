import React from 'react';
import { MapPin, AlertTriangle, Loader2 } from 'lucide-react';
import './LocationBanner.css';

/**
 * Custom location permission banner — menggantikan native browser popup.
 * Semua elemen interactive punya data-testid untuk automated testing.
 *
 * Props:
 *  - status        : 'idle' | 'requesting' | 'denied' | 'unavailable'
 *  - onAllow       : () => void  — dipanggil saat user klik "Izinkan"
 *  - onDismiss     : () => void  — dipanggil saat user klik "Nanti Saja"
 */
const LocationBanner = ({ status, onAllow, onDismiss }) => {
  const isRequesting  = status === 'requesting';
  const isDenied      = status === 'denied' || status === 'unavailable';

  /* ── State: denied / unavailable ──────────────────── */
  if (isDenied) {
    return (
      <div
        className="location-banner banner-denied"
        data-testid="location-banner"
        role="alert"
      >
        <div className="banner-icon">
          <AlertTriangle size={18} />
        </div>
        <div className="banner-content">
          <p className="banner-title">Akses Lokasi Ditolak</p>
          <p className="banner-desc">
            Aktifkan izin lokasi di pengaturan browser kamu, lalu muat ulang halaman ini untuk menggunakan fitur urutkan berdasarkan jarak.
          </p>
          <div className="banner-actions">
            <button
              className="banner-dismiss-btn"
              onClick={onDismiss}
              data-testid="location-dismiss-btn"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ── State: idle / requesting ──────────────────────── */
  return (
    <div
      className={`location-banner${isRequesting ? ' banner-requesting' : ''}`}
      data-testid="location-banner"
      role="region"
      aria-label="Permintaan akses lokasi"
    >
      <div className="banner-icon">
        {isRequesting
          ? <Loader2 size={18} className="banner-spin" />
          : <MapPin size={18} />
        }
      </div>
      <div className="banner-content">
        <p className="banner-title">
          {isRequesting ? 'Mengakses lokasi…' : 'Izinkan Akses Lokasi'}
        </p>
        <p className="banner-desc">
          {isRequesting
            ? 'Mohon tunggu, sedang mengambil koordinat kamu dari browser.'
            : 'Untuk mengurutkan laporan berdasarkan jarak, LaporKota membutuhkan akses ke lokasi kamu saat ini.'}
        </p>
        {!isRequesting && (
          <div className="banner-actions">
            <button
              className="banner-allow-btn"
              onClick={onAllow}
              data-testid="location-allow-btn"
              disabled={isRequesting}
            >
              <MapPin size={13} />
              Izinkan Lokasi
            </button>
            <button
              className="banner-dismiss-btn"
              onClick={onDismiss}
              data-testid="location-dismiss-btn"
            >
              Nanti Saja
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default LocationBanner;
