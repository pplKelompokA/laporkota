<<<<<<< HEAD
// middleware/auth.js
// Middleware autentikasi JWT + otorisasi berbasis role (RBAC)
// Dipakai oleh semua route yang butuh login: admin, petugas, warga

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// ── In-memory token blacklist (untuk logout) ──────────────────
// Catatan: blacklist ini reset saat server restart.
// Untuk production, pindahkan ke Redis agar persisten.
const tokenBlacklist = new Set();

/**
 * Tambahkan token ke blacklist (dipanggil dari authController.logout)
 */
const blacklistToken = (token) => tokenBlacklist.add(token);

/**
 * Cek apakah token sudah di-blacklist
 */
const isBlacklisted = (token) => tokenBlacklist.has(token);

// ── Middleware: verifyToken ───────────────────────────────────
/**
 * Memverifikasi JWT dari header Authorization.
 * Jika valid → attach req.user = { id_user, nama, email, role }
 * Jika tidak valid / expired → 401
 *
 * Cara pakai di route:
 *   router.get('/protected', verifyToken, handler)
 */
const verifyToken = async (req, res, next) => {
  try {
    // Ambil token dari header: "Authorization: Bearer <token>"
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Token tidak ditemukan.',
      });
    }

    const token = authHeader.split(' ')[1];

    // Cek apakah token sudah di-blacklist (sudah logout)
    if (isBlacklisted(token)) {
      return res.status(401).json({
        success: false,
        message: 'Token tidak valid. Silakan login kembali.',
      });
    }

    // Verifikasi signature & expiry
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Validasi user masih ada & masih aktif di database
    const user = await User.findById(decoded.id_user);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'User tidak ditemukan.',
      });
    }
    if (user.status_akun !== 'aktif') {
      return res.status(403).json({
        success: false,
        message: 'Akun Anda dinonaktifkan. Hubungi administrator.',
      });
    }

    // Simpan data user ke request agar bisa dipakai controller
    req.user  = user;   // { id_user, nama, email, role, status_akun }
    req.token = token;  // disimpan agar bisa di-blacklist saat logout
    next();

  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Sesi telah berakhir. Silakan login kembali.',
      });
    }
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        message: 'Token tidak valid.',
      });
    }
    console.error('[middleware/auth.verifyToken]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// ── Middleware: authorizeRoles ─────────────────────────────────
/**
 * Membatasi akses endpoint berdasarkan role.
 * Harus digunakan SETELAH verifyToken.
 *
 * Cara pakai:
 *   router.get('/admin-only', verifyToken, authorizeRoles('admin'), handler)
 *   router.get('/staff',      verifyToken, authorizeRoles('admin', 'petugas'), handler)
 *
 * @param {...string} roles - Role yang diizinkan
 */
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Tidak terautentikasi.',
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Akses ditolak. Hanya ${roles.join(' / ')} yang diizinkan.`,
      });
    }

=======
// Dummy Middleware untuk Bypass Login sementara
const verifyToken = (req, res, next) => {
  // Kita pura-pura menganggap user yang sedang login adalah admin (agar lonceng notif jalan)
  req.user = { 
    id_user: 'USR-001', 
    role: 'admin' 
  };
  next();
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // Langsung loloskan saja tanpa cek role untuk tahap testing ini
>>>>>>> ba45b68736c1e4a52902d9e6e5a486dbc7902471
    next();
  };
};

<<<<<<< HEAD
module.exports = { verifyToken, authorizeRoles, blacklistToken };
=======
module.exports = { verifyToken, authorizeRoles };
>>>>>>> ba45b68736c1e4a52902d9e6e5a486dbc7902471
