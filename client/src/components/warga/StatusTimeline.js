import React from 'react';
import './StatusTimeline.css';

const statusInfo = {
  menunggu:     { label: 'Menunggu Verifikasi', icon: '📋', color: '#f59e0b' },
  diverifikasi: { label: 'Diverifikasi',        icon: '✅', color: '#3b82f6' },
  diproses:     { label: 'Sedang Diproses',     icon: '🔧', color: '#8b5cf6' },
  selesai:      { label: 'Selesai Ditangani',   icon: '🎉', color: '#10b981' },
  ditolak:      { label: 'Ditolak',             icon: '❌', color: '#ef4444' },
  dibatalkan:   { label: 'Dibatalkan',          icon: '🚫', color: '#6b7280' },
};

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return (
    d.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) +
    ' · ' +
    d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  );
};

const StatusTimeline = ({ history, tanggalDibuat }) => {
  const steps =
    history && history.length > 0
      ? history
      : [{ status: 'menunggu', keterangan: 'Laporan berhasil dikirim oleh warga.', changed_at: tanggalDibuat }];

  return (
    <div className="timeline-wrapper">
      <h3 className="timeline-title">📌 Riwayat Status Laporan</h3>
      <div className="timeline-track">
        {steps.map((step, idx) => {
          const key = (step.status || 'menunggu').toLowerCase();
          const info = statusInfo[key] || { label: step.status, icon: '•', color: '#6b7280' };
          const isFirst = idx === 0;
          const isLast = idx === steps.length - 1;

          return (
            <div key={step.id_history || idx} className="timeline-step">
              {/* Garis penghubung ke atas */}
              {!isFirst && (
                <div className="timeline-line" />
              )}

              {/* Dot */}
              <div className="timeline-dot-wrap">
                <div
                  className="timeline-dot"
                  style={{
                    background: info.color,
                    boxShadow: isLast ? `0 0 0 5px ${info.color}33` : 'none',
                    transform: isLast ? 'scale(1.15)' : 'scale(1)',
                  }}
                >
                  <span className="dot-icon">{info.icon}</span>
                </div>
              </div>

              {/* Konten */}
              <div className="timeline-content">
                <div className="timeline-status-label" style={{ color: info.color }}>
                  {info.label}
                </div>
                <div className="timeline-keterangan">{step.keterangan || '-'}</div>
                <div className="timeline-meta">
                  <span className="timeline-date">{formatDate(step.changed_at)}</span>
                  {step.changed_by && (
                    <span className="timeline-by">oleh {step.changed_by}</span>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default StatusTimeline;
