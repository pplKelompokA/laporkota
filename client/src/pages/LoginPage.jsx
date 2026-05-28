// client/src/pages/LoginPage.jsx
// Halaman login portal Admin & Petugas — desain split layout sesuai mockup

import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { loginUser } from '../services/authService';
import { useAuth } from '../context/AuthContext';


// ── Icon components ───────────────────────────────────────────
const ShieldIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
  </svg>
);

const EyeIcon = ({ open }) => open ? (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
) : (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" />
    <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </svg>
);

const LoginIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
    <polyline points="10 17 15 12 10 7" />
    <line x1="15" y1="12" x2="3" y2="12" />
  </svg>
);

const SpinnerIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"
    style={{ animation: 'spin 0.8s linear infinite' }}>
    <path d="M21 12a9 9 0 1 1-6.219-8.56" />
  </svg>
);

// ─────────────────────────────────────────────────────────────
export default function LoginPage({ type = 'admin' }) {
  const navigate   = useNavigate();
  const { login }  = useAuth();

  const [email,       setEmail]       = useState('');
  const [password,    setPassword]    = useState('');
  const [showPass,    setShowPass]    = useState(false);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState('');
  const [emailError,  setEmailError]  = useState(false);   

  // 🟢 PASTE DI SINI: State riwayat dan useRef
  const [loginHistory, setLoginHistory] = useState([]);
  const passwordInputRef = useRef(null);

  // 🟢 PASTE DI SINI: useEffect
  useEffect(() => {
    let savedHistory = JSON.parse(localStorage.getItem('lk_login_history')) || [];
    // Filter out 'masyarakat' in case it was saved before the restriction was added
    savedHistory = savedHistory.filter(item => ['admin', 'petugas'].includes(item.role?.toLowerCase()));
    setLoginHistory(savedHistory);
  }, []);

  // Isi form otomatis dengan akun demo
  const fillFromHistory = (account) => {
    setEmail(account.email);
    setPassword(''); // Kosongkan password demi keamanan
    setError('');
    setEmailError(false);
    // Otomatis fokus ke kolom password
    if (passwordInputRef.current) {
      passwordInputRef.current.focus();
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setEmailError(false);

    // Validasi sisi client
    if (!email.trim()) {
      setError('Email wajib diisi.');
      setEmailError(true);
      return;
    }
    if (!password) {
      setError('Password wajib diisi.');
      return;
    }

    setLoading(true);
    try {
      const authData = await loginUser(email.trim().toLowerCase(), password);
      login(authData);

      // 🔴 TAMBAHKAN INI: Simpan ke riwayat login hanya untuk admin dan petugas
      if (['admin', 'petugas'].includes(authData.user.role)) {
        const newHistoryItem = { 
          email: authData.user.email, 
          role: authData.user.role 
        };
        
        // Filter agar tidak ada email duplikat, lalu gabungkan dengan yang baru
        const updatedHistory = [
          newHistoryItem,
          ...loginHistory.filter(acc => acc.email !== newHistoryItem.email)
        ].slice(0, 3); // Ambil 3 riwayat terakhir saja
        
        localStorage.setItem('lk_login_history', JSON.stringify(updatedHistory));
        setLoginHistory(updatedHistory);
      }

      // Redirect berdasarkan role
      if (authData.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (authData.user.role === 'petugas') {
        navigate('/petugas/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      // Cek apakah error berasal dari balasan Backend (biasanya menggunakan Axios)
      if (err.response && err.response.data && err.response.data.message) {
        setError(err.response.data.message); // Akan memunculkan "Email atau password salah."
      } 
      // Jika error dari authService lemparan manual
      else if (err.message && err.message !== "Network Error") {
        setError(err.message);
      } 
      // Jika server benar-benar mati/koneksi putus
      else {
        setError("Kesalahan server. Pastikan backend menyala.");
      }
      setEmailError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* ── Global styles ──────────────────────────────────── */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        body { font-family: 'Plus Jakarta Sans', sans-serif; }

        @keyframes spin { to { transform: rotate(360deg); } }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        @keyframes fadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }

        @keyframes slideRight {
          from { opacity: 0; transform: translateX(-24px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        .lk-login-root {
          min-height: 100vh;
          display: flex;
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: #f0f4f8;
        }

        /* ── Left panel ──────────────────────────────────────── */
        .lk-left {
          flex: 1.1;
          background: linear-gradient(145deg, #3aacbd 0%, #2288a0 45%, #1a6e85 100%);
          display: flex;
          flex-direction: column;
          padding: 40px 48px;
          position: relative;
          overflow: hidden;
          animation: fadeIn 0.6s ease;
        }

        /* Dekorasi lingkaran di background */
        .lk-left::before {
          content: '';
          position: absolute;
          width: 420px;
          height: 420px;
          border-radius: 50%;
          background: rgba(255,255,255,0.06);
          top: -120px;
          right: -100px;
          pointer-events: none;
        }
        .lk-left::after {
          content: '';
          position: absolute;
          width: 280px;
          height: 280px;
          border-radius: 50%;
          background: rgba(255,255,255,0.05);
          bottom: 60px;
          right: 40px;
          pointer-events: none;
        }

        .lk-logo {
          display: flex;
          align-items: center;
          gap: 10px;
          animation: slideRight 0.5s ease 0.1s both;
        }

        .lk-logo-icon {
          width: 38px;
          height: 38px;
          background: rgba(255,255,255,0.18);
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          border: 1px solid rgba(255,255,255,0.25);
          backdrop-filter: blur(4px);
        }

        .lk-logo-text {
          font-size: 17px;
          font-weight: 700;
          color: #fff;
          letter-spacing: -0.3px;
        }

        .lk-left-body {
          flex: 1;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding-bottom: 32px;
          animation: slideRight 0.5s ease 0.2s both;
        }

        .lk-portal-tag {
          display: inline-block;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.8px;
          text-transform: uppercase;
          color: rgba(255,255,255,0.65);
          margin-bottom: 16px;
        }

        .lk-portal-title {
          font-size: clamp(32px, 4vw, 48px);
          font-weight: 800;
          color: #fff;
          line-height: 1.1;
          letter-spacing: -1px;
          margin-bottom: 18px;
        }

        .lk-portal-desc {
          font-size: 14px;
          color: rgba(255,255,255,0.72);
          line-height: 1.7;
          max-width: 300px;
        }

        .lk-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          color: rgba(255,255,255,0.85);
          font-size: 11.5px;
          font-weight: 600;
          padding: 7px 14px;
          border-radius: 999px;
          width: fit-content;
          letter-spacing: 0.1px;
          animation: slideRight 0.5s ease 0.3s both;
        }

        .lk-badge-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #fbbf24;
          flex-shrink: 0;
          animation: pulse-dot 2s ease-in-out infinite;
        }

        @keyframes pulse-dot {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.4; }
        }

        /* ── Right panel ─────────────────────────────────────── */
        .lk-right {
          flex: 0.9;
          background: #fff;
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 60px 56px;
          animation: fadeIn 0.5s ease 0.15s both;
        }

        .lk-form-header {
          margin-bottom: 32px;
          animation: fadeUp 0.5s ease 0.25s both;
        }

        .lk-form-title {
          font-size: 24px;
          font-weight: 800;
          color: #111827;
          letter-spacing: -0.5px;
          margin-bottom: 6px;
        }

        .lk-form-subtitle {
          font-size: 13.5px;
          color: #9CA3AF;
          font-weight: 400;
        }

        /* ── Form fields ─────────────────────────────────────── */
        .lk-field {
          margin-bottom: 18px;
          animation: fadeUp 0.5s ease 0.3s both;
        }

        .lk-field:nth-child(2) { animation-delay: 0.35s; }

        .lk-label {
          display: block;
          font-size: 13px;
          font-weight: 600;
          color: #374151;
          margin-bottom: 7px;
          letter-spacing: -0.1px;
        }

        .lk-input-wrap {
          position: relative;
        }

        .lk-input {
          width: 100%;
          padding: 11px 14px;
          font-size: 14px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          color: #111827;
          background: #fff;
          border: 1.5px solid #D1D5DB;
          border-radius: 10px;
          outline: none;
          transition: border-color 0.2s, box-shadow 0.2s;
        }

        .lk-input::placeholder { color: #C4C8D0; }

        .lk-input:focus {
          border-color: #2288a0;
          box-shadow: 0 0 0 3.5px rgba(34,136,160,0.12);
        }

        .lk-input.error {
          border-color: #EF4444;
          box-shadow: 0 0 0 3.5px rgba(239,68,68,0.1);
        }

        .lk-input.has-suffix {
          padding-right: 44px;
        }

        .lk-input-suffix {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          color: #9CA3AF;
          cursor: pointer;
          background: none;
          border: none;
          padding: 4px;
          display: flex;
          align-items: center;
          border-radius: 6px;
          transition: color 0.15s;
        }

        .lk-input-suffix:hover { color: #374151; }

        /* ── Error message ───────────────────────────────────── */
        .lk-error {
          display: flex;
          align-items: center;
          gap: 7px;
          background: #FEF2F2;
          border: 1px solid #FCA5A5;
          color: #DC2626;
          font-size: 12.5px;
          font-weight: 500;
          padding: 9px 13px;
          border-radius: 9px;
          margin-bottom: 18px;
          animation: fadeUp 0.2s ease;
        }

        /* ── Submit button ───────────────────────────────────── */
        .lk-btn {
          width: 100%;
          padding: 12px;
          background: linear-gradient(135deg, #3aacbd 0%, #2288a0 100%);
          color: #fff;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 14px;
          font-weight: 700;
          letter-spacing: -0.1px;
          border: none;
          border-radius: 10px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          transition: opacity 0.2s, transform 0.15s, box-shadow 0.2s;
          box-shadow: 0 4px 14px rgba(34,136,160,0.3);
          animation: fadeUp 0.5s ease 0.4s both;
        }

        .lk-btn:hover:not(:disabled) {
          opacity: 0.92;
          transform: translateY(-1px);
          box-shadow: 0 6px 20px rgba(34,136,160,0.35);
        }

        .lk-btn:active:not(:disabled) { transform: translateY(0); }

        .lk-btn:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        /* ── Demo accounts ───────────────────────────────────── */
        .lk-demo {
          margin-top: 28px;
          padding-top: 22px;
          border-top: 1px solid #F3F4F6;
          animation: fadeUp 0.5s ease 0.5s both;
        }

        .lk-demo-title {
          font-size: 11.5px;
          font-weight: 700;
          letter-spacing: 1.2px;
          text-transform: uppercase;
          color: #9CA3AF;
          margin-bottom: 12px;
        }

        .lk-demo-list {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .lk-demo-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 9px 12px;
          background: #F9FAFB;
          border: 1px solid #F3F4F6;
          border-radius: 9px;
          cursor: pointer;
          transition: background 0.15s, border-color 0.15s;
        }

        .lk-demo-item:hover {
          background: #EFF8FA;
          border-color: #BAE0E8;
        }

        .lk-demo-info { display: flex; flex-direction: column; gap: 2px; }

        .lk-demo-email {
          font-size: 12px;
          font-weight: 600;
          color: #374151;
          letter-spacing: -0.2px;
        }

        .lk-demo-pw {
          font-size: 11px;
          color: #9CA3AF;
        }

        .lk-demo-role {
          font-size: 10.5px;
          font-weight: 700;
          letter-spacing: 0.4px;
          text-transform: uppercase;
          padding: 3px 9px;
          border-radius: 999px;
          flex-shrink: 0;
        }

        .lk-demo-role.admin {
          background: #FEF3C7;
          color: #92400E;
        }

        .lk-demo-role.petugas {
          background: #DBEAFE;
          color: #1D4ED8;
        }

        /* ── Responsive ──────────────────────────────────────── */
        @media (max-width: 768px) {
          .lk-left { display: none; }
          .lk-right { flex: 1; padding: 40px 28px; }
        }
      `}</style>

      <div className="lk-login-root">
        {/* ── Panel Kiri ─────────────────────────────────────── */}
        <div className="lk-left">
          {/* Logo */}
          <div className="lk-logo">
            <div className="lk-logo-icon">
              <ShieldIcon />
            </div>
            <span className="lk-logo-text">LaporKota</span>
          </div>

          {/* Konten tengah */}
          <div className="lk-left-body">
            <span className="lk-portal-tag">{type === 'warga' ? 'Portal Publik' : 'Internal Panel'}</span>
            <h1 className="lk-portal-title">{type === 'warga' ? 'Portal Warga' : <>Portal<br />Internal</>}</h1>
            <p className="lk-portal-desc">
              {type === 'warga'
                ? <>Masuk untuk melaporkan fasilitas kota yang rusak<br />dan berikan dukungan terhadap laporan lainnya.</>
                : <>Masuk sebagai Admin atau Petugas untuk mengelola<br />dan menindaklanjuti laporan warga secara efisien.</>
              }
            </p>
          </div>

          {/* Badge bawah */}
          <div className="lk-badge">
            <span className="lk-badge-dot" />
            Sistem Pelaporan Fasilitas Kota
          </div>
        </div>

        {/* ── Panel Kanan ────────────────────────────────────── */}
        <div className="lk-right">
          <div style={{ maxWidth: 360, width: '100%', margin: '0 auto' }}>
            
            {type === 'warga' && (
              <button
                type="button"
                onClick={() => navigate('/dashboard')}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#6b7280',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontSize: '13px',
                  fontWeight: '600',
                  marginBottom: '24px',
                  padding: 0
                }}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="19" y1="12" x2="5" y2="12"></line>
                  <polyline points="12 19 5 12 12 5"></polyline>
                </svg>
                Kembali ke Beranda
              </button>
            )}

            {/* Header form */}
            <div className="lk-form-header">
              <h2 className="lk-form-title">Masuk ke Akun</h2>
              <p className="lk-form-subtitle">Masukkan kredensial Anda</p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} noValidate>

              {/* Error banner */}
              {error && (
                <div className="lk-error">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="12" />
                    <line x1="12" y1="16" x2="12.01" y2="16" />
                  </svg>
                  {error}
                </div>
              )}

              {/* Email */}
              <div className="lk-field">
                <label className="lk-label" htmlFor="email">Email</label>
                <div className="lk-input-wrap">
                  <input
                    id="email"
                    type="email"
                    className={`lk-input${emailError ? ' error' : ''}`}
                    placeholder="contoh@laporkota.id"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError(false);
                      if (error)      setError('');
                    }}
                    autoComplete="email"
                    autoFocus
                  />
                </div>
              </div>

              {/* Password */}
              <div className="lk-field" style={{ marginBottom: 24 }}>
                <label className="lk-label" htmlFor="password">Password</label>
                <div className="lk-input-wrap">
                  <input
                    id="password"
                    ref={passwordInputRef}
                    type={showPass ? 'text' : 'password'}
                    className="lk-input has-suffix"
                    placeholder="Masukkan password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (error) setError('');
                    }}
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    className="lk-input-suffix"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'Sembunyikan password' : 'Tampilkan password'}
                  >
                    <EyeIcon open={showPass} />
                  </button>
                </div>
              </div>

              {/* Submit */}
              <button type="submit" className="lk-btn" disabled={loading}>
                {loading ? <SpinnerIcon /> : <LoginIcon />}
                {loading ? 'Memverifikasi...' : 'Masuk'}
              </button>
            </form>

            {/* Riwayat Login */}
            {type === 'admin' && loginHistory.length > 0 && (
              <div className="lk-demo">
                <p className="lk-demo-title">Riwayat Login</p>
                <div className="lk-demo-list">
                  {loginHistory.map((acc) => (
                    <div
                      key={acc.email}
                      className="lk-demo-item"
                      onClick={() => fillFromHistory(acc)}
                      role="button"
                      tabIndex={0}
                    >
                      <div className="lk-demo-info">
                        <span className="lk-demo-email">{acc.email}</span>
                        <span className="lk-demo-pw">Klik untuk masukkan password</span>
                      </div>
                      <span className={`lk-demo-role ${acc.role.toLowerCase()}`}>
                        {acc.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}