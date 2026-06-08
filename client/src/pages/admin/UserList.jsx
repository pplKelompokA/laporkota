// client/src/pages/admin/UserListPage.jsx
// Daftar semua user admin & petugas — termasuk fitur hapus & nonaktifkan akun

import { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate }  from 'react-router-dom';
import { useAuth }      from '../../context/AuthContext';
import { getAllUsers, deleteUser, updateUserStatus } from '../../services/userService';

// ─────────────────────────────────────────────────────────────
// ── Micro helpers
// ─────────────────────────────────────────────────────────────
const fmt = (d) => new Date(d).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });

const initial = (name = '') =>
  name.trim().split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() || '?';

// ── Icons ─────────────────────────────────────────────────────
const Ic = ({ d, size = 16, stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const ic = {
  plus:    'M12 5v14M5 12h14',
  search:  'M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z',
  trash:   'M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6',
  power:   'M18.36 6.64A9 9 0 1 1 5.64 5.64M12 2v10',
  arrow:   'M19 12H5M12 5l-7 7 7 7',
  warn:    'M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0zM12 9v4M12 17h.01',
  check:   'M20 6L9 17l-5-5',
  refresh: 'M23 4v6h-6M1 20v-6h6M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15',
  x:       'M18 6L6 18M6 6l12 12',
};

// ─────────────────────────────────────────────────────────────
// ── Toast
// ─────────────────────────────────────────────────────────────
const Toast = ({ toasts }) => (
  <div style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10 }}>
    {toasts.map(t => (
      <div key={t.id} style={{
        display: 'flex', alignItems: 'center', gap: 10,
        padding: '12px 18px', borderRadius: 12, minWidth: 260,
        background: t.type === 'success' ? '#ECFDF5' : '#FEF2F2',
        border:     `1px solid ${t.type === 'success' ? '#A7F3D0' : '#FECACA'}`,
        color:      t.type === 'success' ? '#065F46' : '#DC2626',
        fontSize: 13, fontWeight: 500,
        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
        animation: 'slideUp 0.2s ease',
      }}>
        <span style={{ fontSize: 16 }}>{t.type === 'success' ? '✓' : '✕'}</span>
        {t.message}
      </div>
    ))}
  </div>
);

// ─────────────────────────────────────────────────────────────
// ── Delete Confirmation Modal
// ─────────────────────────────────────────────────────────────
const DeleteModal = ({ user, onCancel, onConfirm, loading, error }) => {
  const overlayRef = useRef();
  // Tutup saat klik overlay
  const handleOverlay = (e) => { if (e.target === overlayRef.current) onCancel(); };

  // Tutup saat tekan Escape
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape') onCancel(); };
    window.addEventListener('keydown', fn);
    return () => window.removeEventListener('keydown', fn);
  }, [onCancel]);

  return (
    <div ref={overlayRef} onClick={handleOverlay} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 1000, padding: 20, backdropFilter: 'blur(2px)',
      animation: 'fadeIn 0.15s ease',
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, width: '100%', maxWidth: 420,
        boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
        animation: 'scaleIn 0.2s ease',
        overflow: 'hidden',
      }}>
        {/* Red top bar */}
        <div style={{ height: 5, background: 'linear-gradient(90deg, #EF4444, #DC2626)' }} />

        <div style={{ padding: '28px 28px 24px' }}>
          {/* Warning icon */}
          <div style={{
            width: 52, height: 52, borderRadius: '50%',
            background: '#FEF2F2', display: 'flex', alignItems: 'center', justifyContent: 'center',
            marginBottom: 16, color: '#EF4444',
          }}>
            <Ic d={ic.warn} size={24} />
          </div>

          <h2 style={{ fontSize: 18, fontWeight: 800, color: '#111827', marginBottom: 8 }}>
            Hapus Akun Ini?
          </h2>
          <p style={{ fontSize: 13.5, color: '#6B7280', lineHeight: 1.6, marginBottom: 18 }}>
            Anda akan menghapus akun{' '}
            <strong style={{ color: '#111827' }}>{user.nama}</strong>{' '}
            (<span style={{ fontFamily: 'monospace', fontSize: 12 }}>{user.email}</span>).
            Tindakan ini <strong style={{ color: '#DC2626' }}>tidak dapat dibatalkan</strong>{' '}
            dan semua data akun akan dihapus permanen.
          </p>

          {/* User preview */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '12px 14px', background: '#FFF7F7',
            border: '1px solid #FECACA', borderRadius: 12, marginBottom: 20,
          }}>
            <div style={{
              width: 42, height: 42, borderRadius: '50%',
              background: 'linear-gradient(135deg, #FCA5A5, #EF4444)',
              color: '#fff', fontWeight: 800, fontSize: 16,
              display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            }}>
              {initial(user.nama)}
            </div>
            <div style={{ minWidth: 0 }}>
              <p style={{ fontWeight: 700, fontSize: 13.5, color: '#111827', marginBottom: 2 }}>
                {user.nama}
              </p>
              <p style={{ fontSize: 12, color: '#6B7280', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {user.email}
              </p>
            </div>
            <span style={{
              marginLeft: 'auto', flexShrink: 0,
              padding: '3px 10px', borderRadius: 999, fontSize: 11, fontWeight: 700,
              background: user.role === 'admin' ? '#FEF3C7' : '#DBEAFE',
              color:      user.role === 'admin' ? '#92400E' : '#1D4ED8',
            }}>
              {user.role}
            </span>
          </div>

          {/* Error dari API */}
          {error && (
            <div style={{
              padding: '10px 14px', background: '#FEF2F2', border: '1px solid #FECACA',
              borderRadius: 10, color: '#DC2626', fontSize: 13, marginBottom: 16,
              display: 'flex', alignItems: 'center', gap: 8,
            }}>
              <Ic d={ic.warn} size={14} /> {error}
            </div>
          )}

          {/* Buttons */}
          <div style={{ display: 'flex', gap: 10 }}>
            <button onClick={onCancel} disabled={loading} style={{
              flex: 1, padding: '11px', fontSize: 13.5, fontWeight: 600,
              fontFamily: 'inherit', background: '#fff', color: '#374151',
              border: '1.5px solid #E5E7EB', borderRadius: 10, cursor: 'pointer',
            }}>
              Batal
            </button>
            <button onClick={onConfirm} disabled={loading} style={{
              flex: 1, padding: '11px', fontSize: 13.5, fontWeight: 700,
              fontFamily: 'inherit',
              background: loading ? '#FCA5A5' : 'linear-gradient(135deg, #EF4444, #DC2626)',
              color: '#fff', border: 'none', borderRadius: 10, cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7,
              transition: 'opacity 0.2s',
            }}>
              {loading
                ? <><span style={{ display: 'inline-flex', animation: 'spin 0.8s linear infinite' }}><Ic d={ic.refresh} size={15} /></span> Menghapus...</>
                : <><Ic d={ic.trash} size={15} /> Ya, Hapus</>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// ── User Row Card
// ─────────────────────────────────────────────────────────────
const UserCard = ({ user, currentUserId, onDelete, onToggleStatus }) => {
  const isMe      = user.id_user === currentUserId;
  const isActive  = user.status_akun === 'aktif';
  const roleColor = user.role === 'admin'
    ? { bg: '#FEF3C7', text: '#92400E' }
    : { bg: '#DBEAFE', text: '#1D4ED8' };

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 20px',
      borderBottom: '1px solid #F3F4F6',
      background: isMe ? '#FAFFFE' : '#fff',
      transition: 'background 0.15s',
      opacity: isActive ? 1 : 0.65,
    }}>
      {/* Avatar */}
      <div style={{
        width: 42, height: 42, borderRadius: '50%', flexShrink: 0,
        background: isActive
          ? 'linear-gradient(135deg, #3aacbd, #2288a0)'
          : '#D1D5DB',
        color: '#fff', fontWeight: 800, fontSize: 15,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {initial(user.nama)}
      </div>

      {/* Info */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2, flexWrap: 'wrap' }}>
          <span style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{user.nama}</span>
          {isMe && (
            <span style={{
              fontSize: 10.5, fontWeight: 700, padding: '1px 7px', borderRadius: 999,
              background: '#EFF6FF', color: '#3B82F6', border: '1px solid #BFDBFE',
            }}>Anda</span>
          )}
          <span style={{
            fontSize: 11, fontWeight: 700, padding: '2px 9px', borderRadius: 999,
            background: roleColor.bg, color: roleColor.text,
          }}>
            {user.role}
          </span>
          <span style={{
            fontSize: 11, fontWeight: 600, padding: '2px 9px', borderRadius: 999,
            background: isActive ? '#D1FAE5' : '#F3F4F6',
            color:      isActive ? '#065F46' : '#9CA3AF',
          }}>
            {isActive ? 'Aktif' : 'Nonaktif'}
          </span>
        </div>
        <p style={{ fontSize: 12.5, color: '#6B7280', marginBottom: 1,
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {user.email}
        </p>
        {user.no_hp && (
          <p style={{ fontSize: 11.5, color: '#9CA3AF' }}>{user.no_hp}</p>
        )}
      </div>

      {/* Joined date */}
      <div style={{ fontSize: 11.5, color: '#9CA3AF', flexShrink: 0, textAlign: 'right', display: 'none' }}
        className="ul-date">
        <span>Dibuat</span><br />
        <span style={{ fontWeight: 600, color: '#6B7280' }}>{fmt(user.created_at)}</span>
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
        {/* Toggle aktif/nonaktif — tidak bisa untuk diri sendiri */}
        <button
          onClick={() => onToggleStatus(user)}
          disabled={isMe}
          title={isMe ? 'Tidak bisa mengubah status akun sendiri' : (isActive ? 'Nonaktifkan akun' : 'Aktifkan akun')}
          style={{
            width: 36, height: 36, borderRadius: 9, border: 'none', cursor: isMe ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: isMe ? '#F9FAFB' : isActive ? '#FEF3C7' : '#D1FAE5',
            color:      isMe ? '#D1D5DB' : isActive ? '#92400E' : '#065F46',
            transition: 'all 0.15s',
          }}>
          <Ic d={ic.power} size={15} />
        </button>

        {/* Hapus — tidak bisa untuk diri sendiri */}
        <button
          onClick={() => onDelete(user)}
          disabled={isMe}
          title={isMe ? 'Tidak bisa menghapus akun sendiri' : 'Hapus akun'}
          style={{
            width: 36, height: 36, borderRadius: 9, border: 'none', cursor: isMe ? 'not-allowed' : 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: isMe ? '#F9FAFB' : '#FEF2F2',
            color:      isMe ? '#D1D5DB' : '#EF4444',
            transition: 'all 0.15s',
          }}>
          <Ic d={ic.trash} size={15} />
        </button>
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// ── Main Page
// ─────────────────────────────────────────────────────────────
export default function UserListPage() {
  const navigate       = useNavigate();
  const { user: me }   = useAuth();

  const [users,       setUsers]       = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [search,      setSearch]      = useState('');
  const [filterRole,  setFilterRole]  = useState('');     // '' | 'admin' | 'petugas'
  const [filterStatus, setFilterStatus] = useState('');   // '' | 'aktif' | 'nonaktif'

  // Modal state
  const [deleteTarget,  setDeleteTarget]  = useState(null);  // user yang akan dihapus
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError,   setDeleteError]   = useState('');

  // Toast
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const addToast = (message, type = 'success') => {
    const id = ++toastId.current;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3500);
  };

  // ── Fetch users ──────────────────────────────────────────
  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getAllUsers({ role: filterRole, status: filterStatus });
      setUsers(res.data);
    } catch (err) {
      addToast(err.message || 'Gagal memuat data.', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterRole, filterStatus]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  // ── Client-side search filter ────────────────────────────
  const displayed = users.filter(u => {
    if (!search) return true;
    const q = search.toLowerCase();
    return u.nama.toLowerCase().includes(q) || u.email.toLowerCase().includes(q);
  });

  // ── Stats ────────────────────────────────────────────────
  const totalAdmin   = users.filter(u => u.role === 'admin').length;
  const totalPetugas = users.filter(u => u.role === 'petugas').length;
  const totalNonaktif = users.filter(u => u.status_akun === 'nonaktif').length;

  // ── Delete flow ──────────────────────────────────────────
  const handleDeleteClick   = (user) => { setDeleteTarget(user); setDeleteError(''); };
  const handleDeleteCancel  = () => { if (!deleteLoading) { setDeleteTarget(null); setDeleteError(''); } };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setDeleteLoading(true);
    setDeleteError('');
    try {
      await deleteUser(deleteTarget.id_user);
      setUsers(prev => prev.filter(u => u.id_user !== deleteTarget.id_user));
      setDeleteTarget(null);
      addToast(`Akun ${deleteTarget.nama} berhasil dihapus.`);
    } catch (err) {
      setDeleteError(err.message || 'Gagal menghapus akun.');
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── Toggle status flow ───────────────────────────────────
  const handleToggleStatus = async (user) => {
    const newStatus = user.status_akun === 'aktif' ? 'nonaktif' : 'aktif';
    const label     = newStatus === 'aktif' ? 'diaktifkan' : 'dinonaktifkan';
    try {
      await updateUserStatus(user.id_user, newStatus);
      setUsers(prev => prev.map(u =>
        u.id_user === user.id_user ? { ...u, status_akun: newStatus } : u
      ));
      addToast(`Akun ${user.nama} berhasil ${label}.`);
    } catch (err) {
      addToast(err.message || 'Gagal mengubah status akun.', 'error');
    }
  };

  // ─────────────────────────────────────────────────────────
  return (
    <>
      <style>{styles}</style>

      <div className="ul-root">

        {/* ── Header ─────────────────────────────────────── */}
        <div className="ul-header">
          <div>
            <div className="ul-breadcrumb">Manajemen User</div>
            <h1 className="ul-title">Daftar Akun</h1>
          </div>
          <button className="ul-btn-add" onClick={() => navigate('/admin/users/add')}>
            <Ic d={ic.plus} size={15} stroke={2.5} /> Tambah Akun
          </button>
        </div>

        {/* ── Stats ──────────────────────────────────────── */}
        <div className="ul-stats">
          {[
            { label: 'Total Admin',    value: totalAdmin,    bg: '#FFFBEB', border: '#FDE68A', color: '#92400E' },
            { label: 'Total Petugas',  value: totalPetugas,  bg: '#EFF6FF', border: '#BFDBFE', color: '#1E40AF' },
            { label: 'Akun Nonaktif',  value: totalNonaktif, bg: '#F3F4F6', border: '#E5E7EB', color: '#374151' },
            { label: 'Total Akun',     value: users.length,  bg: '#F0FDFA', border: '#99F6E4', color: '#0D9488' },
          ].map(s => (
            <div key={s.label} style={{
              flex: 1, padding: '16px 20px', borderRadius: 14,
              background: s.bg, border: `1px solid ${s.border}`,
            }}>
              <p style={{ fontSize: 26, fontWeight: 800, color: s.color, marginBottom: 2 }}>{s.value}</p>
              <p style={{ fontSize: 12, color: '#6B7280', fontWeight: 500 }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* ── Filter & Search ─────────────────────────────── */}
        <div className="ul-toolbar">
          {/* Search */}
          <div style={{ position: 'relative', flex: 1, maxWidth: 320 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', display: 'flex' }}>
              <Ic d={ic.search} size={15} />
            </span>
            <input
              type="text" placeholder="Cari nama atau email..."
              value={search} onChange={e => setSearch(e.target.value)}
              className="ul-search"
            />
          </div>

          {/* Role filter */}
          <div className="ul-filter-group">
            {['', 'admin', 'petugas'].map(r => (
              <button key={r} onClick={() => setFilterRole(r)}
                className={`ul-filter-btn${filterRole === r ? ' active' : ''}`}>
                {r === '' ? 'Semua Role' : r.charAt(0).toUpperCase() + r.slice(1)}
              </button>
            ))}
          </div>

          {/* Status filter */}
          <div className="ul-filter-group">
            {['', 'aktif', 'nonaktif'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)}
                className={`ul-filter-btn${filterStatus === s ? ' active' : ''}`}>
                {s === '' ? 'Semua Status' : s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>

          {/* Refresh */}
          <button onClick={fetchUsers} className="ul-icon-btn" title="Refresh">
            <Ic d={ic.refresh} size={15} />
          </button>
        </div>

        {/* ── Table Card ──────────────────────────────────── */}
        <div className="ul-card">

          {/* Table head */}
          <div style={{
            display: 'flex', alignItems: 'center', padding: '11px 20px',
            background: '#F9FAFB', borderBottom: '1px solid #F0F0F0',
            fontSize: 11.5, fontWeight: 700, color: '#9CA3AF',
            letterSpacing: 0.5, textTransform: 'uppercase',
          }}>
            <span style={{ flex: 1 }}>Pengguna</span>
            <span style={{ width: 84, textAlign: 'right' }}>Aksi</span>
          </div>

          {/* Loading skeleton */}
          {loading && (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#9CA3AF', fontSize: 14 }}>
              <div style={{ display: 'inline-flex', animation: 'spin 0.8s linear infinite', marginBottom: 10 }}>
                <Ic d={ic.refresh} size={20} />
              </div>
              <p>Memuat data...</p>
            </div>
          )}

          {/* Empty state */}
          {!loading && displayed.length === 0 && (
            <div style={{ padding: '56px 20px', textAlign: 'center' }}>
              <div style={{ fontSize: 42, marginBottom: 14 }}>👤</div>
              <p style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 6 }}>
                {search || filterRole || filterStatus ? 'Tidak ada hasil ditemukan' : 'Belum ada akun'}
              </p>
              <p style={{ fontSize: 13, color: '#9CA3AF', marginBottom: 20 }}>
                {search ? `Tidak ada user dengan kata kunci "${search}"` : 'Tambah akun admin atau petugas pertama.'}
              </p>
              {!search && (
                <button className="ul-btn-add" onClick={() => navigate('/admin/users/add')}>
                  <Ic d={ic.plus} size={14} stroke={2.5} /> Tambah Akun
                </button>
              )}
            </div>
          )}

          {/* User rows */}
          {!loading && displayed.map(user => (
            <UserCard
              key={user.id_user}
              user={user}
              currentUserId={me?.id_user}
              onDelete={handleDeleteClick}
              onToggleStatus={handleToggleStatus}
            />
          ))}

          {/* Footer count */}
          {!loading && displayed.length > 0 && (
            <div style={{
              padding: '10px 20px', fontSize: 12, color: '#9CA3AF',
              background: '#F9FAFB', borderTop: '1px solid #F0F0F0',
            }}>
              Menampilkan <strong style={{ color: '#374151' }}>{displayed.length}</strong> dari{' '}
              <strong style={{ color: '#374151' }}>{users.length}</strong> akun
              {(search || filterRole || filterStatus) && ' (difilter)'}
            </div>
          )}
        </div>
      </div>

      {/* ── Delete Modal ─────────────────────────────────── */}
      {deleteTarget && (
        <DeleteModal
          user={deleteTarget}
          loading={deleteLoading}
          error={deleteError}
          onCancel={handleDeleteCancel}
          onConfirm={handleDeleteConfirm}
        />
      )}

      {/* ── Toast ────────────────────────────────────────── */}
      <Toast toasts={toasts} />
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// ── Styles
// ─────────────────────────────────────────────────────────────
const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .ul-root {
    min-height: 100vh; background: #F5F7FA;
    font-family: 'Plus Jakarta Sans', sans-serif;
    padding: 32px 40px 60px;
  }

  .ul-header {
    display: flex; align-items: flex-start;
    justify-content: space-between; margin-bottom: 24px; gap: 16px;
  }
  .ul-breadcrumb { font-size: 12px; color: #9CA3AF; margin-bottom: 4px; }
  .ul-title { font-size: 26px; font-weight: 800; color: #111827; letter-spacing: -0.5px; }

  .ul-stats {
    display: flex; gap: 14px; margin-bottom: 20px;
  }

  .ul-toolbar {
    display: flex; align-items: center; gap: 10px;
    margin-bottom: 16px; flex-wrap: wrap;
  }

  .ul-search {
    width: 100%; padding: 9px 14px 9px 36px;
    font-size: 13.5px; font-family: inherit; color: #111827;
    background: #fff; border: 1.5px solid #E5E7EB;
    border-radius: 10px; outline: none; transition: border-color 0.2s, box-shadow 0.2s;
  }
  .ul-search:focus { border-color: #2288a0; box-shadow: 0 0 0 3px rgba(34,136,160,0.1); }
  .ul-search::placeholder { color: #C4C8D0; }

  .ul-filter-group {
    display: flex; background: #fff;
    border: 1.5px solid #E5E7EB; border-radius: 10px; overflow: hidden;
  }
  .ul-filter-btn {
    padding: 8px 13px; font-size: 12.5px; font-weight: 600;
    font-family: inherit; color: #6B7280; background: transparent;
    border: none; cursor: pointer; transition: all 0.15s;
    border-right: 1px solid #F3F4F6;
  }
  .ul-filter-btn:last-child { border-right: none; }
  .ul-filter-btn:hover { background: #F9FAFB; color: #374151; }
  .ul-filter-btn.active { background: #EFF8FA; color: #2288a0; font-weight: 700; }

  .ul-icon-btn {
    width: 38px; height: 38px; border-radius: 10px;
    border: 1.5px solid #E5E7EB; background: #fff; color: #6B7280;
    display: flex; align-items: center; justify-content: center;
    cursor: pointer; transition: all 0.15s; flex-shrink: 0;
  }
  .ul-icon-btn:hover { border-color: #D1D5DB; color: #374151; background: #F9FAFB; }

  .ul-card {
    background: #fff; border: 1px solid #F0F0F0;
    border-radius: 16px; overflow: hidden;
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  }

  .ul-btn-add {
    display: inline-flex; align-items: center; gap: 7px;
    padding: 10px 18px; font-size: 13.5px; font-weight: 700;
    font-family: inherit;
    background: linear-gradient(135deg, #3aacbd, #2288a0);
    color: #fff; border: none; border-radius: 10px;
    cursor: pointer; transition: opacity 0.2s, transform 0.15s;
    box-shadow: 0 4px 14px rgba(34,136,160,0.25); flex-shrink: 0;
  }
  .ul-btn-add:hover { opacity: 0.9; transform: translateY(-1px); }

  @keyframes fadeIn  { from { opacity: 0; } to { opacity: 1; } }
  @keyframes scaleIn { from { opacity: 0; transform: scale(0.94); } to { opacity: 1; transform: scale(1); } }
  @keyframes slideUp { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
  @keyframes spin    { to { transform: rotate(360deg); } }

  @media (max-width: 860px) {
    .ul-root { padding: 20px 16px 48px; }
    .ul-stats { flex-wrap: wrap; }
    .ul-stats > div { flex: 1 1 calc(50% - 7px); }
    .ul-toolbar { gap: 8px; }
    .ul-header { flex-direction: column; }
  }
`;