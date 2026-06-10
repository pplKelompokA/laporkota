// client/src/pages/admin/LoginLogPage.jsx
// Halaman log aktivitas login seluruh pengguna — admin only

import { useCallback, useEffect, useRef, useState } from 'react';
import { getLoginLogs, getLoginLogStats } from '../../services/loginlogService';

// ─────────────────────────────────────────────────────────────
// ── Helpers
// ─────────────────────────────────────────────────────────────
const fmtDateTime = (d) =>
  new Date(d).toLocaleString('id-ID', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit', second: '2-digit',
  });

const fmtDate = (d) =>
  new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

const todayISO = () => new Date().toISOString().split('T')[0];

// Potong user agent agar tidak terlalu panjang
const shortUA = (ua) => {
  if (!ua) return '—';
  const browser = ua.match(/(Chrome|Firefox|Safari|Edge|Opera)\/[\d.]+/)?.[0]
    || ua.match(/(MSIE|Trident)\/?[\d.]+/)?.[0];
  const os = ua.match(/\(([^)]+)\)/)?.[1]?.split(';')?.[0];
  if (browser && os) return `${browser} · ${os}`;
  return ua.length > 60 ? ua.slice(0, 60) + '…' : ua;
};

// ── Icons ─────────────────────────────────────────────────────
const Ic = ({ d, size = 16, stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ic = {
  search:  'M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z',
  refresh: 'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
  check:   'M20 6L9 17l-5-5',
  x:       'M18 6L6 18M6 6l12 12',
  chevL:   'M15 18l-6-6 6-6',
  chevR:   'M9 18l6-6-6-6',
  cal:     'M3 4h18v18H3zM16 2v4M8 2v4M3 10h18',
  filter:  'M22 3H2l8 9.46V19l4 2v-8.54L22 3z',
  warn:    'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01',
  monitor: 'M2 3h20v14H2zM8 21h8M12 17v4',
  user:    'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
};

// ─────────────────────────────────────────────────────────────
// ── Label map untuk alasan_gagal
// ─────────────────────────────────────────────────────────────
const ALASAN_MAP = {
  email_tidak_ditemukan: { label: 'Email tidak ditemukan', bg: '#FEF3C7', color: '#92400E' },
  password_salah:        { label: 'Password salah',        bg: '#FEE2E2', color: '#991B1B' },
  akun_nonaktif:         { label: 'Akun nonaktif',         bg: '#F3F4F6', color: '#374151' },
  role_tidak_valid:      { label: 'Role tidak valid',      bg: '#EDE9FE', color: '#5B21B6' },
};

// ─────────────────────────────────────────────────────────────
// ── Stat Card
// ─────────────────────────────────────────────────────────────
const StatCard = ({ label, value, bg, border, color, sub }) => (
  <div style={{
    flex: 1, padding: '16px 20px', borderRadius: 14,
    background: bg, border: `1px solid ${border}`,
    minWidth: 0,
  }}>
    <p style={{ fontSize: 28, fontWeight: 800, color, marginBottom: 2, lineHeight: 1 }}>
      {value ?? '—'}
    </p>
    <p style={{ fontSize: 12, color: '#6B7280', fontWeight: 500 }}>{label}</p>
    {sub && <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 3 }}>{sub}</p>}
  </div>
);

// ─────────────────────────────────────────────────────────────
// ── Log Row
// ─────────────────────────────────────────────────────────────
const LogRow = ({ log, idx }) => {
  const ok      = log.status === 'berhasil';
  const alasan  = ALASAN_MAP[log.alasan_gagal];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '36px 1fr 160px 160px 130px',
      alignItems: 'center',
      gap: 12, padding: '12px 20px',
      borderBottom: '1px solid #F3F4F6',
      background: idx % 2 === 0 ? '#fff' : '#FAFAFA',
      transition: 'background 0.1s',
      fontSize: 13,
    }}
      onMouseEnter={e => e.currentTarget.style.background = '#F0FDFA'}
      onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 0 ? '#fff' : '#FAFAFA'}
    >
      {/* Status icon */}
      <div style={{
        width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        background: ok ? '#D1FAE5' : '#FEE2E2',
        color: ok ? '#059669' : '#DC2626',
      }}>
        <Ic d={ok ? ic.check : ic.x} size={14} stroke={2.5} />
      </div>

      {/* Email + user info */}
      <div style={{ minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap', marginBottom: 2 }}>
          <span style={{
            fontWeight: 600, color: '#111827',
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
          }}>
            {log.email}
          </span>
          {log.role_user && (
            <span style={{
              fontSize: 10.5, fontWeight: 700, padding: '1px 8px', borderRadius: 999,
              background: log.role_user === 'admin' ? '#FEF3C7' : '#DBEAFE',
              color:      log.role_user === 'admin' ? '#92400E' : '#1D4ED8',
              flexShrink: 0,
            }}>
              {log.role_user}
            </span>
          )}
        </div>
        {log.nama_user
          ? <p style={{ fontSize: 11.5, color: '#6B7280' }}>{log.nama_user}</p>
          : <p style={{ fontSize: 11.5, color: '#D1D5DB', fontStyle: 'italic' }}>User tidak dikenali</p>
        }
        {/* User agent — tampil di baris ketiga */}
        <p style={{ fontSize: 11, color: '#9CA3AF', marginTop: 1 }} title={log.user_agent || ''}>
          {shortUA(log.user_agent)}
        </p>
      </div>

      {/* Status + alasan */}
      <div>
        <span style={{
          display: 'inline-block', padding: '3px 10px', borderRadius: 999,
          fontSize: 11.5, fontWeight: 700,
          background: ok ? '#D1FAE5' : '#FEE2E2',
          color:      ok ? '#065F46' : '#991B1B',
          marginBottom: 4,
        }}>
          {ok ? '✓ Berhasil' : '✕ Gagal'}
        </span>
        {alasan && (
          <div>
            <span style={{
              display: 'inline-block', padding: '2px 8px', borderRadius: 999,
              fontSize: 10.5, fontWeight: 600,
              background: alasan.bg, color: alasan.color,
            }}>
              {alasan.label}
            </span>
          </div>
        )}
      </div>

      {/* IP Address */}
      <div>
        <p style={{ fontFamily: 'monospace', fontSize: 12, color: '#374151', marginBottom: 2 }}>
          {log.ip_address || '—'}
        </p>
      </div>

      {/* Waktu */}
      <div style={{ textAlign: 'right' }}>
        <p style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>
          {new Date(log.created_at).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </p>
        <p style={{ fontSize: 11, color: '#9CA3AF' }}>
          {fmtDate(log.created_at)}
        </p>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// ── Pagination
// ─────────────────────────────────────────────────────────────
const Pagination = ({ page, totalPages, onChange }) => {
  if (totalPages <= 1) return null;

  // Buat array nomor halaman yang ditampilkan
  const pages = [];
  const delta = 2;
  for (let i = Math.max(1, page - delta); i <= Math.min(totalPages, page + delta); i++) {
    pages.push(i);
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      gap: 6, padding: '16px 20px',
      borderTop: '1px solid #F3F4F6', background: '#FAFAFA',
    }}>
      <button onClick={() => onChange(page - 1)} disabled={page === 1}
        style={pgBtn(page === 1)}>
        <Ic d={ic.chevL} size={14} />
      </button>

      {pages[0] > 1 && (
        <>
          <button onClick={() => onChange(1)} style={pgBtn(false)}>1</button>
          {pages[0] > 2 && <span style={{ color: '#9CA3AF', fontSize: 13 }}>…</span>}
        </>
      )}

      {pages.map(p => (
        <button key={p} onClick={() => onChange(p)}
          style={pgBtn(false, p === page)}>
          {p}
        </button>
      ))}

      {pages[pages.length - 1] < totalPages && (
        <>
          {pages[pages.length - 1] < totalPages - 1 && <span style={{ color: '#9CA3AF', fontSize: 13 }}>…</span>}
          <button onClick={() => onChange(totalPages)} style={pgBtn(false)}>{totalPages}</button>
        </>
      )}

      <button onClick={() => onChange(page + 1)} disabled={page === totalPages}
        style={pgBtn(page === totalPages)}>
        <Ic d={ic.chevR} size={14} />
      </button>
    </div>
  );
};

const pgBtn = (disabled, active = false) => ({
  minWidth: 34, height: 34, borderRadius: 8, border: 'none',
  fontSize: 13, fontWeight: active ? 700 : 500, cursor: disabled ? 'not-allowed' : 'pointer',
  fontFamily: 'inherit', display: 'flex', alignItems: 'center', justifyContent: 'center',
  background: active ? 'linear-gradient(135deg,#3aacbd,#2288a0)' : disabled ? '#F9FAFB' : '#fff',
  color:      active ? '#fff' : disabled ? '#D1D5DB' : '#374151',
  border:     active ? 'none' : '1.5px solid #E5E7EB',
  transition: 'all 0.15s',
});

// ─────────────────────────────────────────────────────────────
// ── Skeleton loader row
// ─────────────────────────────────────────────────────────────
const SkeletonRow = () => (
  <div style={{
    display: 'grid', gridTemplateColumns: '36px 1fr 160px 160px 130px',
    gap: 12, padding: '14px 20px', borderBottom: '1px solid #F3F4F6', alignItems: 'center',
  }}>
    {[36, 0, 100, 80, 80].map((w, i) => (
      <div key={i} style={{
        height: i === 1 ? 42 : 28, width: w || '100%',
        borderRadius: 8, background: '#F3F4F6',
        animation: 'pulse 1.4s ease-in-out infinite',
      }} />
    ))}
  </div>
);

// ─────────────────────────────────────────────────────────────
// ── Main Page
// ─────────────────────────────────────────────────────────────
export default function LoginLogPage() {
  const [logs,       setLogs]       = useState([]);
  const [stats,      setStats]      = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [statsLoad,  setStatsLoad]  = useState(true);
  const [error,      setError]      = useState('');

  // Pagination
  const [page,       setPage]       = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total,      setTotal]      = useState(0);
  const LIMIT = 20;

  // Filters
  const [search,    setSearch]    = useState('');
  const [status,    setStatus]    = useState('');
  const [dateFrom,  setDateFrom]  = useState('');
  const [dateTo,    setDateTo]    = useState('');

  // Debounce search
  const searchTimer = useRef(null);

  // ── Fetch stats ──────────────────────────────────────────
  useEffect(() => {
    setStatsLoad(true);
    getLoginLogStats()
      .then(setStats)
      .catch(() => {})
      .finally(() => setStatsLoad(false));
  }, []);

  // ── Fetch logs ───────────────────────────────────────────
  const fetchLogs = useCallback(async (pg = 1) => {
    setLoading(true);
    setError('');
    try {
      const res = await getLoginLogs({
        status,
        email:     search || undefined,
        date_from: dateFrom || undefined,
        date_to:   dateTo   || undefined,
        page:      pg,
        limit:     LIMIT,
      });
      setLogs(res.data);
      setTotal(res.total);
      setTotalPages(res.totalPages);
      setPage(pg);
    } catch (err) {
      setError(err.message || 'Gagal memuat log.');
    } finally {
      setLoading(false);
    }
  }, [status, search, dateFrom, dateTo]);

  useEffect(() => { fetchLogs(1); }, [fetchLogs]);

  // Search debounce
  const handleSearch = (val) => {
    setSearch(val);
    clearTimeout(searchTimer.current);
    searchTimer.current = setTimeout(() => fetchLogs(1), 500);
  };

  const handleReset = () => {
    setSearch(''); setStatus(''); setDateFrom(''); setDateTo('');
  };

  const hasFilter = search || status || dateFrom || dateTo;

  // ─────────────────────────────────────────────────────────
  return (
    <>
      <style>{styles}</style>

      <div className="ll-root">

        {/* ── Header ─────────────────────────────────────── */}
        <div className="ll-header">
          <div>
            <div className="ll-breadcrumb">Keamanan Sistem</div>
            <h1 className="ll-title">Log Aktivitas Login</h1>
          </div>
          <button className="ll-icon-btn" onClick={() => { fetchLogs(page); getLoginLogStats().then(setStats); }}
            title="Refresh data">
            <Ic d={ic.refresh} size={15} />
          </button>
        </div>

        {/* ── Stats ──────────────────────────────────────── */}
        <div className="ll-stats">
          <StatCard
            label="Login Hari Ini"
            value={statsLoad ? '…' : stats?.totalHariIni}
            bg="#F0FDFA" border="#99F6E4" color="#0D9488"
            sub="Total percobaan"
          />
          <StatCard
            label="Berhasil Hari Ini"
            value={statsLoad ? '…' : stats?.berhasilHariIni}
            bg="#ECFDF5" border="#A7F3D0" color="#059669"
          />
          <StatCard
            label="Gagal Hari Ini"
            value={statsLoad ? '…' : stats?.gagalHariIni}
            bg="#FEF2F2" border="#FECACA" color="#DC2626"
          />
          <StatCard
            label="Gagal 7 Hari"
            value={statsLoad ? '…' : stats?.gagal7Hari}
            bg="#FFFBEB" border="#FDE68A" color="#D97706"
            sub="Potensi ancaman"
          />
        </div>

        {/* ── Top gagal (jika ada) ────────────────────────── */}
        {!statsLoad && stats?.topEmailGagal?.length > 0 && (
          <div className="ll-card" style={{ padding: '16px 20px', marginBottom: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 12 }}>
              <span style={{ color: '#EF4444' }}><Ic d={ic.warn} size={15} /></span>
              <p style={{ fontSize: 12, fontWeight: 700, color: '#374151', letterSpacing: 0.3 }}>
                EMAIL PALING SERING GAGAL LOGIN (7 HARI TERAKHIR)
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
              {stats.topEmailGagal.map(e => (
                <div key={e.email}
                  onClick={() => setSearch(e.email)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 7,
                    padding: '5px 12px', borderRadius: 999, cursor: 'pointer',
                    background: '#FEF2F2', border: '1px solid #FECACA',
                    transition: 'opacity 0.15s',
                  }}
                  title="Klik untuk filter">
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#991B1B' }}>{e.email}</span>
                  <span style={{
                    fontSize: 11, fontWeight: 700, padding: '1px 6px', borderRadius: 999,
                    background: '#DC2626', color: '#fff',
                  }}>{e.count}×</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Toolbar ────────────────────────────────────── */}
        <div className="ll-toolbar">
          {/* Search email */}
          <div style={{ position: 'relative', flex: 1, maxWidth: 300 }}>
            <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', display: 'flex', pointerEvents: 'none' }}>
              <Ic d={ic.search} size={14} />
            </span>
            <input
              type="text" placeholder="Cari email..." value={search}
              onChange={e => handleSearch(e.target.value)}
              className="ll-search"
            />
          </div>

          {/* Status filter */}
          <div className="ll-filter-group">
            {[
              { val: '',          label: 'Semua' },
              { val: 'berhasil',  label: '✓ Berhasil' },
              { val: 'gagal',     label: '✕ Gagal' },
            ].map(f => (
              <button key={f.val} onClick={() => setStatus(f.val)}
                className={`ll-filter-btn${status === f.val ? ' active' : ''}`}>
                {f.label}
              </button>
            ))}
          </div>

          {/* Date range */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
              className="ll-date-input" title="Dari tanggal"
              max={dateTo || todayISO()}
            />
            <span style={{ fontSize: 12, color: '#9CA3AF' }}>—</span>
            <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
              className="ll-date-input" title="Sampai tanggal"
              min={dateFrom} max={todayISO()}
            />
          </div>

          {/* Reset filter */}
          {hasFilter && (
            <button onClick={handleReset} className="ll-reset-btn" title="Reset filter">
              <Ic d={ic.x} size={13} stroke={2.5} /> Reset
            </button>
          )}
        </div>

        {/* ── Table Card ──────────────────────────────────── */}
        <div className="ll-card">

          {/* Table head */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '36px 1fr 160px 160px 130px',
            gap: 12, padding: '10px 20px',
            background: '#F9FAFB', borderBottom: '1px solid #F0F0F0',
            fontSize: 11, fontWeight: 700, color: '#9CA3AF',
            letterSpacing: 0.5, textTransform: 'uppercase',
          }}>
            <span />
            <span>Pengguna</span>
            <span>Status</span>
            <span>IP Address</span>
            <span style={{ textAlign: 'right' }}>Waktu</span>
          </div>

          {/* Error state */}
          {error && (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: '#DC2626', fontSize: 13 }}>
              <span style={{ fontSize: 28, display: 'block', marginBottom: 8 }}>⚠</span>
              {error}
            </div>
          )}

          {/* Loading skeleton */}
          {loading && !error && (
            Array.from({ length: 8 }).map((_, i) => <SkeletonRow key={i} />)
          )}

          {/* Empty state */}
          {!loading && !error && logs.length === 0 && (
            <div style={{ padding: '56px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 44, marginBottom: 14 }}>📋</div>
              <p style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 6 }}>
                {hasFilter ? 'Tidak ada log yang cocok' : 'Belum ada log aktivitas'}
              </p>
              <p style={{ fontSize: 13, color: '#9CA3AF' }}>
                {hasFilter
                  ? 'Coba ubah atau reset filter pencarian.'
                  : 'Log akan muncul setelah ada percobaan login.'}
              </p>
              {hasFilter && (
                <button onClick={handleReset} className="ll-reset-btn" style={{ margin: '16px auto 0', display: 'inline-flex' }}>
                  <Ic d={ic.x} size={13} stroke={2.5} /> Reset Filter
                </button>
              )}
            </div>
          )}

          {/* Log rows */}
          {!loading && !error && logs.map((log, i) => (
            <LogRow key={log.id_log} log={log} idx={i} />
          ))}

          {/* Footer: count + pagination */}
          {!loading && !error && logs.length > 0 && (
            <>
              <div style={{
                padding: '10px 20px', fontSize: 12, color: '#9CA3AF',
                background: '#F9FAFB', borderTop: '1px solid #F0F0F0',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <span>
                  Menampilkan{' '}
                  <strong style={{ color: '#374151' }}>
                    {(page - 1) * LIMIT + 1}–{Math.min(page * LIMIT, total)}
                  </strong>{' '}
                  dari <strong style={{ color: '#374151' }}>{total}</strong> log
                  {hasFilter && ' (difilter)'}
                </span>
                <span>Halaman {page} dari {totalPages}</span>
              </div>
              <Pagination page={page} totalPages={totalPages} onChange={pg => fetchLogs(pg)} />
            </>
          )}
        </div>
      </div>
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// ── Styles — konsisten dengan AddUserPage & UserListPage
// ─────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .ll-root {
    min-height: 100vh; background: #F5F7FA;
    font-family: 'Plus Jakarta Sans', sans-serif;
    padding: 32px 40px 60px;
  }

  .ll-header {
    display: flex; align-items: flex-start;
    justify-content: space-between; margin-bottom: 24px; gap: 12px;
  }
  .ll-breadcrumb { font-size: 12px; color: #9CA3AF; margin-bottom: 4px; }
  .ll-title { font-size: 26px; font-weight: 800; color: #111827; letter-spacing: -0.5px; }

  .ll-stats {
    display: flex; gap: 14px; margin-bottom: 16px; flex-wrap: wrap;
  }

  .ll-card {
    background: #fff; border: 1px solid #F0F0F0;
    border-radius: 16px; overflow: hidden;
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  }

  .ll-toolbar {
    display: flex; align-items: center; gap: 10px;
    margin-bottom: 14px; flex-wrap: wrap;
  }

  .ll-search {
    width: 100%; padding: 9px 14px 9px 33px;
    font-size: 13px; font-family: inherit; color: #111827;
    background: #fff; border: 1.5px solid #E5E7EB;
    border-radius: 10px; outline: none;
    transition: border-color 0.2s, box-shadow 0.2s;
  }
  .ll-search:focus { border-color: #2288a0; box-shadow: 0 0 0 3px rgba(34,136,160,0.1); }
  .ll-search::placeholder { color: #C4C8D0; }

  .ll-filter-group {
    display: flex; background: #fff;
    border: 1.5px solid #E5E7EB; border-radius: 10px; overflow: hidden;
  }
  .ll-filter-btn {
    padding: 8px 14px; font-size: 12.5px; font-weight: 600;
    font-family: inherit; color: #6B7280; background: transparent;
    border: none; border-right: 1px solid #F3F4F6; cursor: pointer; transition: all 0.15s;
  }
  .ll-filter-btn:last-child { border-right: none; }
  .ll-filter-btn:hover  { background: #F9FAFB; color: #374151; }
  .ll-filter-btn.active { background: #EFF8FA; color: #2288a0; font-weight: 700; }

  .ll-date-input {
    padding: 8px 10px; font-size: 12.5px; font-family: inherit;
    color: #374151; background: #fff;
    border: 1.5px solid #E5E7EB; border-radius: 10px; outline: none;
    transition: border-color 0.2s;
    cursor: pointer;
  }
  .ll-date-input:focus { border-color: #2288a0; box-shadow: 0 0 0 3px rgba(34,136,160,0.1); }

  .ll-reset-btn {
    display: inline-flex; align-items: center; gap: 5px;
    padding: 8px 13px; font-size: 12.5px; font-weight: 600;
    font-family: inherit; color: #6B7280; background: #fff;
    border: 1.5px solid #E5E7EB; border-radius: 10px;
    cursor: pointer; transition: all 0.15s;
  }
  .ll-reset-btn:hover { background: #F9FAFB; color: #374151; border-color: #D1D5DB; }

  .ll-icon-btn {
    width: 38px; height: 38px; border-radius: 10px; flex-shrink: 0;
    border: 1.5px solid #E5E7EB; background: #fff; color: #6B7280;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: all 0.15s;
  }
  .ll-icon-btn:hover { border-color: #D1D5DB; color: #374151; background: #F9FAFB; }

  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50%       { opacity: 0.4; }
  }

  @media (max-width: 900px) {
    .ll-root { padding: 20px 16px 48px; }
    .ll-stats > div { flex: 1 1 calc(50% - 7px); }
  }

  @media (max-width: 640px) {
    .ll-toolbar { flex-direction: column; align-items: stretch; }
    .ll-search { max-width: 100%; }
  }
`;