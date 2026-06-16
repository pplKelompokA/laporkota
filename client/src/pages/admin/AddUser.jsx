// client/src/pages/admin/AddUserPage.jsx
// Halaman tambah akun Admin / Petugas — portal internal LaporKota

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createUser } from '../../services/userService';

// ── Icons ─────────────────────────────────────────────────────
const Icon = ({ d, size = 18, stroke = 2 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

const Icons = {
  user:    'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  mail:    'M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2zM22 6l-10 7L2 6',
  lock:    'M19 11H5a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7a2 2 0 0 0-2-2zM7 11V7a5 5 0 0 1 10 0v4',
  phone:   'M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.69 13.1a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.6 2.18h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L7.91 9.91a16 16 0 0 0 6.18 6.18l.95-.95a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z',
  map:     'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0zM12 10m-3 0a3 3 0 1 0 6 0 3 3 0 0 0-6 0',
  eye:     'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z',
  eyeoff:  'M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24M1 1l22 22',
  check:   'M20 6L9 17l-5-5',
  arrow:   'M19 12H5M12 5l-7 7 7 7',
  shield:  'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  spinner: 'M21 12a9 9 0 1 1-6.22-8.56',
  plus:    'M12 5v14M5 12h14',
};

// ── Password strength checker ─────────────────────────────────
const getStrength = (pw) => {
  if (!pw) return { score: 0, label: '', color: '' };
  let score = 0;
  if (pw.length >= 8)              score++;
  if (/[A-Z]/.test(pw))           score++;
  if (/[a-z]/.test(pw))           score++;
  if (/\d/.test(pw))              score++;
  if (/[^A-Za-z0-9]/.test(pw))   score++;
  const map = [
    { label: '',          color: '' },
    { label: 'Lemah',     color: '#EF4444' },
    { label: 'Cukup',     color: '#F59E0B' },
    { label: 'Sedang',    color: '#F59E0B' },
    { label: 'Kuat',      color: '#10B981' },
    { label: 'Sangat kuat', color: '#059669' },
  ];
  return { score, ...map[score] };
};

// ── Field component ───────────────────────────────────────────
const Field = ({ label, error, required, children }) => (
  <div style={{ marginBottom: 18 }}>
    <label style={{
      display: 'block', fontSize: 13, fontWeight: 600,
      color: error ? '#DC2626' : '#374151', marginBottom: 6,
    }}>
      {label} {required && <span style={{ color: '#EF4444' }}>*</span>}
    </label>
    {children}
    {error && (
      <p style={{ marginTop: 5, fontSize: 12, color: '#DC2626', display: 'flex', alignItems: 'center', gap: 4 }}>
        <span>⚠</span> {error}
      </p>
    )}
  </div>
);

// ── Input component ───────────────────────────────────────────
const Input = ({ icon, error, suffix, ...props }) => (
  <div style={{ position: 'relative' }}>
    {icon && (
      <span style={{
        position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)',
        color: error ? '#EF4444' : '#9CA3AF', display: 'flex', pointerEvents: 'none',
      }}>
        <Icon d={Icons[icon]} size={16} />
      </span>
    )}
    <input
      {...props}
      style={{
        width: '100%', padding: `11px ${suffix ? '44px' : '14px'} 11px ${icon ? '38px' : '14px'}`,
        fontSize: 13.5, fontFamily: 'inherit',
        color: '#111827', background: '#fff',
        border: `1.5px solid ${error ? '#EF4444' : '#E5E7EB'}`,
        borderRadius: 10, outline: 'none', boxSizing: 'border-box',
        transition: 'border-color 0.2s, box-shadow 0.2s',
        ...(props.style || {}),
      }}
      onFocus={e => {
        e.target.style.borderColor = error ? '#EF4444' : '#2288a0';
        e.target.style.boxShadow   = `0 0 0 3px ${error ? 'rgba(239,68,68,0.1)' : 'rgba(34,136,160,0.12)'}`;
      }}
      onBlur={e => {
        e.target.style.borderColor = error ? '#EF4444' : '#E5E7EB';
        e.target.style.boxShadow   = 'none';
      }}
    />
    {suffix}
  </div>
);

// ── Role Card ─────────────────────────────────────────────────
const RoleCard = ({ value, selected, onClick, label, desc, color }) => (
  <div
    onClick={onClick}
    style={{
      flex: 1, padding: '14px 16px', borderRadius: 12, cursor: 'pointer',
      border: `2px solid ${selected ? color : '#E5E7EB'}`,
      background: selected ? `${color}10` : '#FAFAFA',
      transition: 'all 0.2s', position: 'relative', userSelect: 'none',
    }}
  >
    {selected && (
      <span style={{
        position: 'absolute', top: 10, right: 10,
        width: 18, height: 18, borderRadius: '50%',
        background: color, display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon d={Icons.check} size={11} stroke={3} />
      </span>
    )}
    <p style={{ fontWeight: 700, fontSize: 13.5, color: selected ? color : '#374151', marginBottom: 3 }}>
      {label}
    </p>
    <p style={{ fontSize: 12, color: '#6B7280', lineHeight: 1.4 }}>{desc}</p>
  </div>
);

// =============================================================
// Main Page
// =============================================================
export default function AddUserPage() {
  const navigate = useNavigate();

  const [form, setForm]       = useState({
    nama: '', email: '', password: '', confirmPassword: '',
    role: 'petugas', no_hp: '', alamat: '',
  });
  const [errors, setErrors]   = useState({});
  const [showPw, setShowPw]   = useState(false);
  const [showCpw, setShowCpw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null); // data user yang baru dibuat

  const strength = getStrength(form.password);

  // ── Field updater ─────────────────────────────────────────
  const set = (key) => (e) => {
    setForm(f => ({ ...f, [key]: e.target.value }));
    if (errors[key]) setErrors(er => ({ ...er, [key]: '' }));
  };

  // ── Client-side validation ────────────────────────────────
  const validate = () => {
    const e = {};
    if (!form.nama.trim())          e.nama = 'Nama wajib diisi.';
    if (!form.email.trim())         e.email = 'Email wajib diisi.';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
                                    e.email = 'Format email tidak valid.';
    if (!form.password)             e.password = 'Password wajib diisi.';
    else if (strength.score < 2)    e.password = 'Password terlalu lemah.';
    if (!form.confirmPassword)      e.confirmPassword = 'Konfirmasi password wajib diisi.';
    else if (form.password !== form.confirmPassword)
                                    e.confirmPassword = 'Password tidak cocok.';
    return e;
  };

  // ── Submit ─────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const newUser = await createUser({
        nama:     form.nama.trim(),
        email:    form.email.trim().toLowerCase(),
        password: form.password,
        role:     form.role,
        no_hp:    form.no_hp.trim()  || undefined,
        alamat:   form.alamat.trim() || undefined,
      });
      setSuccess(newUser);
    } catch (err) {
      // Error dari backend (mis. email duplikat)
      const msg = err.message || 'Gagal membuat akun.';
      if (msg.toLowerCase().includes('email')) {
        setErrors({ email: msg });
      } else {
        setErrors({ _global: msg });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({ nama: '', email: '', password: '', confirmPassword: '', role: 'petugas', no_hp: '', alamat: '' });
    setErrors({});
    setSuccess(null);
  };

  // ── Success screen ────────────────────────────────────────
  if (success) {
    return (
      <>
        <style>{pageStyles}</style>
        <div className="au-root">
          <div className="au-card" style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center', padding: '52px 40px' }}>
            <div style={{
              width: 72, height: 72, borderRadius: '50%',
              background: 'linear-gradient(135deg, #D1FAE5, #A7F3D0)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 20px', fontSize: 32,
            }}>✓</div>
            <h2 style={{ fontSize: 22, fontWeight: 800, color: '#111827', marginBottom: 8 }}>
              Akun Berhasil Dibuat!
            </h2>
            <p style={{ fontSize: 13.5, color: '#6B7280', marginBottom: 28, lineHeight: 1.6 }}>
              Akun <strong style={{ color: '#111827' }}>{success.nama}</strong> dengan role{' '}
              <span style={{
                display: 'inline-block', padding: '1px 10px', borderRadius: 999, fontSize: 12,
                fontWeight: 700, background: success.role === 'admin' ? '#FEF3C7' : '#DBEAFE',
                color: success.role === 'admin' ? '#92400E' : '#1D4ED8',
              }}>{success.role}</span>{' '}
              sudah aktif dan siap digunakan.
            </p>

            <div style={{
              background: '#F9FAFB', border: '1px solid #F3F4F6',
              borderRadius: 12, padding: '16px 20px', marginBottom: 28, textAlign: 'left',
            }}>
              {[
                ['Nama',  success.nama],
                ['Email', success.email],
                ['Role',  success.role],
                ['No. HP', success.no_hp || '—'],
              ].map(([k, v]) => (
                <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '5px 0', fontSize: 13, borderBottom: '1px solid #F3F4F6' }}>
                  <span style={{ color: '#6B7280' }}>{k}</span>
                  <span style={{ fontWeight: 600, color: '#111827' }}>{v}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button onClick={handleReset} className="au-btn-secondary" style={{ flex: 1 }}>
                + Tambah Akun Lain
              </button>
              <button onClick={() => navigate('/admin/users')} className="au-btn-primary" style={{ flex: 1 }}>
                Lihat Semua User
              </button>
            </div>
          </div>
        </div>
      </>
    );
  }

  // ── Form screen ───────────────────────────────────────────
  return (
    <>
      <style>{pageStyles}</style>
      <div className="au-root">

        {/* ── Header ───────────────────────────────────── */}
        <div className="au-header">
          <button className="au-back" onClick={() => navigate(-1)}>
            <Icon d={Icons.arrow} size={16} /> Kembali
          </button>
          <div>
            <div className="au-breadcrumb">Manajemen User &rsaquo; Tambah Akun</div>
            <h1 className="au-title">Tambah Akun Baru</h1>
          </div>
        </div>

        {/* ── Layout ───────────────────────────────────── */}
        <div className="au-layout">

          {/* ── Form Card ──────────────────────────────── */}
          <div className="au-card au-form-card">

            {/* Global error */}
            {errors._global && (
              <div className="au-error-banner">
                <span>⚠</span> {errors._global}
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate>

              {/* ── Section: Info Dasar ─────────────────── */}
              <p className="au-section-label">Informasi Dasar</p>

              <Field label="Nama Lengkap" error={errors.nama} required>
                <Input
                  icon="user" error={errors.nama}
                  type="text" placeholder="cth. Budi Santoso"
                  value={form.nama} onChange={set('nama')}
                  autoComplete="off"
                />
              </Field>

              <Field label="Email" error={errors.email} required>
                <Input
                  icon="mail" error={errors.email}
                  type="email" placeholder="cth. budi@laporkota.id"
                  value={form.email} onChange={set('email')}
                  autoComplete="off"
                />
              </Field>

              <Field label="No. HP" error={errors.no_hp}>
                <Input
                  icon="phone" type="tel"
                  placeholder="cth. 081234567890 (opsional)"
                  value={form.no_hp} onChange={set('no_hp')}
                />
              </Field>

              <Field label="Alamat" error={errors.alamat}>
                <textarea
                  placeholder="Alamat lengkap (opsional)"
                  value={form.alamat} onChange={set('alamat')}
                  rows={2}
                  style={{
                    width: '100%', padding: '11px 14px', fontSize: 13.5,
                    fontFamily: 'inherit', color: '#111827', background: '#fff',
                    border: '1.5px solid #E5E7EB', borderRadius: 10,
                    outline: 'none', resize: 'vertical', boxSizing: 'border-box',
                    transition: 'border-color 0.2s',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#2288a0'; e.target.style.boxShadow = '0 0 0 3px rgba(34,136,160,0.12)'; }}
                  onBlur={e  => { e.target.style.borderColor = '#E5E7EB'; e.target.style.boxShadow = 'none'; }}
                />
              </Field>

              <div className="au-divider" />

              {/* ── Section: Role ───────────────────────── */}
              <p className="au-section-label">Role Akun</p>
              <div style={{ display: 'flex', gap: 10, marginBottom: 18 }}>
                <RoleCard
                  value="admin" selected={form.role === 'admin'}
                  onClick={() => { setForm(f => ({ ...f, role: 'admin' })); }}
                  label="Admin" color="#B45309"
                  desc="Verifikasi laporan, kelola sistem & pengguna"
                />
                <RoleCard
                  value="petugas" selected={form.role === 'petugas'}
                  onClick={() => { setForm(f => ({ ...f, role: 'petugas' })); }}
                  label="Petugas" color="#1D4ED8"
                  desc="Tangani & perbarui status laporan di lapangan"
                />
              </div>

              <div className="au-divider" />

              {/* ── Section: Password ───────────────────── */}
              <p className="au-section-label">Kata Sandi</p>

              <Field label="Password" error={errors.password} required>
                <Input
                  icon="lock" error={errors.password}
                  type={showPw ? 'text' : 'password'}
                  placeholder="Min. 8 karakter (huruf + angka)"
                  value={form.password} onChange={set('password')}
                  autoComplete="new-password"
                  suffix={
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      style={{
                        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: '#9CA3AF', display: 'flex', padding: 4, borderRadius: 6,
                      }}>
                      <Icon d={showPw ? Icons.eyeoff : Icons.eye} size={16} />
                    </button>
                  }
                />
                {/* Password strength bar */}
                {form.password && (
                  <div style={{ marginTop: 8 }}>
                    <div style={{ display: 'flex', gap: 4, marginBottom: 4 }}>
                      {[1,2,3,4,5].map(i => (
                        <div key={i} style={{
                          flex: 1, height: 3, borderRadius: 99,
                          background: i <= strength.score ? strength.color : '#E5E7EB',
                          transition: 'background 0.3s',
                        }} />
                      ))}
                    </div>
                    <p style={{ fontSize: 11.5, color: strength.color, fontWeight: 600 }}>
                      {strength.label}
                    </p>
                  </div>
                )}
              </Field>

              <Field label="Konfirmasi Password" error={errors.confirmPassword} required>
                <Input
                  icon="lock" error={errors.confirmPassword}
                  type={showCpw ? 'text' : 'password'}
                  placeholder="Ulangi password"
                  value={form.confirmPassword} onChange={set('confirmPassword')}
                  autoComplete="new-password"
                  suffix={
                    <button type="button" onClick={() => setShowCpw(v => !v)}
                      style={{
                        position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                        background: 'none', border: 'none', cursor: 'pointer',
                        color: '#9CA3AF', display: 'flex', padding: 4, borderRadius: 6,
                      }}>
                      <Icon d={showCpw ? Icons.eyeoff : Icons.eye} size={16} />
                    </button>
                  }
                />
              </Field>

              {/* ── Actions ─────────────────────────────── */}
              <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
                <button type="button" onClick={handleReset} className="au-btn-secondary" style={{ flex: '0 0 auto', padding: '11px 20px' }}>
                  Reset
                </button>
                <button type="submit" className="au-btn-primary" style={{ flex: 1 }} disabled={loading}>
                  {loading
                    ? <><span className="au-spin"><Icon d={Icons.spinner} size={16} stroke={2.5} /></span> Menyimpan...</>
                    : <><Icon d={Icons.plus} size={16} /> Buat Akun</>
                  }
                </button>
              </div>

            </form>
          </div>

          {/* ── Info Panel ─────────────────────────────── */}
          <div className="au-side">

            {/* Preview card */}
            <div className="au-card au-preview">
              <p className="au-section-label" style={{ marginBottom: 16 }}>Preview Akun</p>
              <div className="au-avatar">
                {form.nama ? form.nama.charAt(0).toUpperCase() : '?'}
              </div>
              <p style={{ fontWeight: 700, fontSize: 15, color: '#111827', marginBottom: 2, textAlign: 'center' }}>
                {form.nama || <span style={{ color: '#D1D5DB' }}>Nama lengkap</span>}
              </p>
              <p style={{ fontSize: 12.5, color: '#9CA3AF', marginBottom: 14, textAlign: 'center' }}>
                {form.email || <span style={{ color: '#E5E7EB' }}>email@laporkota.id</span>}
              </p>
              <span style={{
                display: 'inline-block', padding: '4px 14px', borderRadius: 999,
                fontSize: 11.5, fontWeight: 700,
                background: form.role === 'admin' ? '#FEF3C7' : '#DBEAFE',
                color:      form.role === 'admin' ? '#92400E' : '#1D4ED8',
              }}>
                {form.role === 'admin' ? 'Admin' : 'Petugas'}
              </span>
              {form.no_hp && (
                <p style={{ fontSize: 12, color: '#6B7280', marginTop: 12 }}>
                  📞 {form.no_hp}
                </p>
              )}
            </div>

            {/* Checklist */}
            <div className="au-card" style={{ padding: '20px 20px' }}>
              <p className="au-section-label" style={{ marginBottom: 12 }}>Syarat Password</p>
              {[
                ['Min. 8 karakter',       form.password.length >= 8],
                ['Ada huruf kapital',     /[A-Z]/.test(form.password)],
                ['Ada huruf kecil',       /[a-z]/.test(form.password)],
                ['Ada angka',             /\d/.test(form.password)],
                ['Konfirmasi cocok',      form.password && form.password === form.confirmPassword],
              ].map(([label, pass]) => (
                <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8, fontSize: 12.5 }}>
                  <span style={{
                    width: 18, height: 18, borderRadius: '50%', flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    background: pass ? '#D1FAE5' : '#F3F4F6',
                    color: pass ? '#059669' : '#D1D5DB',
                    fontSize: 11, fontWeight: 700,
                    border: `1px solid ${pass ? '#A7F3D0' : '#E5E7EB'}`,
                    transition: 'all 0.2s',
                  }}>
                    {pass ? '✓' : '·'}
                  </span>
                  <span style={{ color: pass ? '#374151' : '#9CA3AF', transition: 'color 0.2s' }}>
                    {label}
                  </span>
                </div>
              ))}
            </div>

          </div>
        </div>
      </div>
    </>
  );
}

// ── Styles ────────────────────────────────────────────────────
const pageStyles = `
  @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

  .au-root {
    min-height: 100vh;
    background: #F5F7FA;
    font-family: 'Plus Jakarta Sans', sans-serif;
    padding: 32px 40px 60px;
  }

  .au-header {
    display: flex;
    align-items: flex-start;
    gap: 16px;
    margin-bottom: 28px;
  }

  .au-back {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 14px; font-size: 13px; font-weight: 600;
    font-family: inherit;
    background: #fff; color: #374151;
    border: 1.5px solid #E5E7EB; border-radius: 9px;
    cursor: pointer; transition: all 0.15s; margin-top: 4px;
    flex-shrink: 0;
  }
  .au-back:hover { background: #F9FAFB; border-color: #D1D5DB; }

  .au-breadcrumb { font-size: 12px; color: #9CA3AF; margin-bottom: 4px; }
  .au-title {
    font-size: 26px; font-weight: 800;
    color: #111827; letter-spacing: -0.5px;
  }

  .au-layout {
    display: grid;
    grid-template-columns: 1fr 300px;
    gap: 20px;
    align-items: start;
  }

  .au-card {
    background: #fff;
    border: 1px solid #F0F0F0;
    border-radius: 16px;
    box-shadow: 0 1px 4px rgba(0,0,0,0.04);
  }
  .au-form-card { padding: 28px 32px; }
  .au-preview {
    padding: 24px 20px;
    display: flex; flex-direction: column; align-items: center;
  }

  .au-section-label {
    font-size: 11px; font-weight: 700; letter-spacing: 1.2px;
    text-transform: uppercase; color: #9CA3AF; margin-bottom: 14px;
  }
  .au-divider { border: none; border-top: 1px solid #F3F4F6; margin: 20px 0; }

  .au-error-banner {
    display: flex; align-items: center; gap: 8px;
    background: #FEF2F2; border: 1px solid #FECACA;
    color: #DC2626; font-size: 13px; padding: 10px 14px;
    border-radius: 10px; margin-bottom: 20px;
  }

  .au-avatar {
    width: 64px; height: 64px; border-radius: 50%;
    background: linear-gradient(135deg, #3aacbd, #2288a0);
    color: #fff; font-size: 26px; font-weight: 800;
    display: flex; align-items: center; justify-content: center;
    margin-bottom: 12px;
  }

  .au-btn-primary {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    padding: 11px 20px; font-size: 13.5px; font-weight: 700;
    font-family: inherit;
    background: linear-gradient(135deg, #3aacbd, #2288a0);
    color: #fff; border: none; border-radius: 10px;
    cursor: pointer; transition: opacity 0.2s, transform 0.15s;
    box-shadow: 0 4px 14px rgba(34,136,160,0.25);
  }
  .au-btn-primary:hover:not(:disabled) { opacity: 0.9; transform: translateY(-1px); }
  .au-btn-primary:disabled { opacity: 0.65; cursor: not-allowed; }

  .au-btn-secondary {
    display: inline-flex; align-items: center; justify-content: center; gap: 7px;
    padding: 11px 20px; font-size: 13.5px; font-weight: 600;
    font-family: inherit;
    background: #fff; color: #374151;
    border: 1.5px solid #E5E7EB; border-radius: 10px;
    cursor: pointer; transition: all 0.15s;
  }
  .au-btn-secondary:hover { background: #F9FAFB; border-color: #D1D5DB; }

  .au-spin { display: inline-flex; animation: spin 0.8s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }

  .au-side { display: flex; flex-direction: column; gap: 16px; }

  @media (max-width: 900px) {
    .au-root { padding: 24px 20px 48px; }
    .au-layout { grid-template-columns: 1fr; }
    .au-side { display: none; }
  }
`;