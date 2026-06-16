// client/src/components/NotificationBell.jsx
// PBI-07 — Bell icon dengan dropdown list notifikasi (admin & petugas)

import { useEffect, useRef, useState } from 'react';
import { useNotifications } from '../../context/NotificationContext';

// ── Icon helpers ─────────────────────────────────────────────
const BellIcon = ({ hasUnread }) => (
  <svg
    width="22" height="22" viewBox="0 0 24 24"
    fill={hasUnread ? 'currentColor' : 'none'}
    stroke="currentColor" strokeWidth="2"
    strokeLinecap="round" strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
    {hasUnread && (
      <circle cx="18" cy="5" r="4" fill="#EF4444" stroke="white" strokeWidth="1.5" />
    )}
  </svg>
);

const CheckAllIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

// ── Time formatter ───────────────────────────────────────────
const timeAgo = (dateStr) => {
  const diff = Math.floor((Date.now() - new Date(dateStr)) / 1000);
  if (diff < 60)     return `${diff}d lalu`;
  if (diff < 3600)   return `${Math.floor(diff / 60)}m lalu`;
  if (diff < 86400)  return `${Math.floor(diff / 3600)}j lalu`;
  return `${Math.floor(diff / 86400)}h lalu`;
};

// ── Jenis → warna badge ──────────────────────────────────────
const jenisBadge = {
  laporan_baru:  { bg: '#DBEAFE', color: '#1D4ED8', label: 'Laporan Baru' },
  status_update: { bg: '#D1FAE5', color: '#065F46', label: 'Status Update' },
  tugas_baru:    { bg: '#FEF3C7', color: '#92400E', label: 'Tugas Baru' },
  umum:          { bg: '#F3F4F6', color: '#374151', label: 'Info' },
};

// ── Komponen utama ───────────────────────────────────────────
export default function NotificationBell() {
  const [open, setOpen] = useState(false);
  const ref             = useRef(null);
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } =
    useNotifications();

  // Tutup dropdown kalau klik di luar
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotifClick = (notif) => {
    if (!notif.status_baca) markAsRead(notif.id_notifikasi);
    // Bisa tambahkan navigasi ke laporan: navigate(`/laporan/${notif.id_laporan}`)
  };

  return (
    <div ref={ref} style={styles.wrapper}>
      {/* ── Bell Button ─────────────────────────────────── */}
      <button
        onClick={() => setOpen((v) => !v)}
        style={styles.bellBtn}
        aria-label={`Notifikasi${unreadCount ? ` (${unreadCount} belum dibaca)` : ''}`}
        title="Notifikasi"
      >
        <BellIcon hasUnread={unreadCount > 0} />
        {unreadCount > 0 && (
          <span style={styles.badge}>
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>

      {/* ── Dropdown ────────────────────────────────────── */}
      {open && (
        <div style={styles.dropdown}>
          {/* Header */}
          <div style={styles.dropHeader}>
            <span style={styles.dropTitle}>Notifikasi</span>
            {unreadCount > 0 && (
              <button onClick={markAllAsRead} style={styles.readAllBtn} title="Tandai semua dibaca">
                <CheckAllIcon /> Tandai semua
              </button>
            )}
          </div>

          {/* List */}
          <div style={styles.list}>
            {loading && (
              <div style={styles.emptyState}>Memuat...</div>
            )}

            {!loading && notifications.length === 0 && (
              <div style={styles.emptyState}>
                <span style={{ fontSize: 32 }}>🔔</span>
                <p style={{ margin: '8px 0 0', color: '#6B7280', fontSize: 13 }}>
                  Belum ada notifikasi
                </p>
              </div>
            )}

            {!loading && notifications.map((notif) => {
              const badge = jenisBadge[notif.jenis_notifikasi] || jenisBadge.umum;
              return (
                <div
                  key={notif.id_notifikasi}
                  style={{
                    ...styles.notifItem,
                    background: notif.status_baca ? '#fff' : '#EFF6FF',
                    borderLeft: notif.status_baca ? '3px solid transparent' : '3px solid #3B82F6',
                  }}
                  onClick={() => handleNotifClick(notif)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && handleNotifClick(notif)}
                >
                  {/* Dot belum dibaca */}
                  {!notif.status_baca && <span style={styles.unreadDot} />}

                  <div style={styles.notifContent}>
                    {/* Badge jenis */}
                    <span style={{ ...styles.jenisBadge, background: badge.bg, color: badge.color }}>
                      {badge.label}
                    </span>

                    <p style={styles.notifJudul}>{notif.judul_notifikasi}</p>
                    <p style={styles.notifPesan}>{notif.pesan}</p>

                    <span style={styles.notifTime}>
                      {timeAgo(notif.created_at)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Styles (inline agar tidak butuh file CSS tambahan) ────────
const styles = {
  wrapper: {
    position: 'relative',
    display: 'inline-block',
  },
  bellBtn: {
    position: 'relative',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '8px',
    borderRadius: '8px',
    color: '#374151',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'background 0.15s',
  },
  badge: {
    position: 'absolute',
    top: 2,
    right: 2,
    background: '#EF4444',
    color: '#fff',
    fontSize: 10,
    fontWeight: 700,
    borderRadius: 999,
    minWidth: 16,
    height: 16,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '0 3px',
    lineHeight: 1,
    border: '1.5px solid #fff',
  },
  dropdown: {
    position: 'absolute',
    top: 'calc(100% + 8px)',
    right: 0,
    width: 360,
    maxHeight: 480,
    background: '#fff',
    borderRadius: 12,
    boxShadow: '0 10px 40px rgba(0,0,0,0.12)',
    border: '1px solid #E5E7EB',
    overflow: 'hidden',
    zIndex: 9999,
    display: 'flex',
    flexDirection: 'column',
  },
  dropHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '14px 16px',
    borderBottom: '1px solid #F3F4F6',
    flexShrink: 0,
  },
  dropTitle: {
    fontWeight: 700,
    fontSize: 15,
    color: '#111827',
  },
  readAllBtn: {
    display: 'flex',
    alignItems: 'center',
    gap: 4,
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#3B82F6',
    fontSize: 12,
    fontWeight: 500,
    padding: '4px 8px',
    borderRadius: 6,
  },
  list: {
    overflowY: 'auto',
    flex: 1,
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    color: '#9CA3AF',
    fontSize: 13,
  },
  notifItem: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: 8,
    padding: '12px 16px',
    cursor: 'pointer',
    borderBottom: '1px solid #F3F4F6',
    transition: 'background 0.1s',
  },
  unreadDot: {
    width: 8,
    height: 8,
    borderRadius: '50%',
    background: '#3B82F6',
    flexShrink: 0,
    marginTop: 5,
  },
  notifContent: {
    flex: 1,
    minWidth: 0,
  },
  jenisBadge: {
    display: 'inline-block',
    fontSize: 10,
    fontWeight: 600,
    padding: '2px 7px',
    borderRadius: 999,
    marginBottom: 4,
    letterSpacing: 0.3,
  },
  notifJudul: {
    margin: '0 0 2px',
    fontSize: 13,
    fontWeight: 600,
    color: '#111827',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  notifPesan: {
    margin: '0 0 4px',
    fontSize: 12,
    color: '#6B7280',
    lineHeight: 1.4,
    display: '-webkit-box',
    WebkitLineClamp: 2,
    WebkitBoxOrient: 'vertical',
    overflow: 'hidden',
  },
  notifTime: {
    fontSize: 11,
    color: '#9CA3AF',
  },
};