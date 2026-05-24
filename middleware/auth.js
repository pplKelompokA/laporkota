// middleware/Auth.js
// Middleware autentikasi JWT + otorisasi berbasis role (RBAC)
// Dipakai oleh semua route yang butuh login: admin, petugas, warga

const jwt  = require('jsonwebtoken');
const User = require('../models/User');

// ── In-memory token blacklist (untuk logout) ──────────────────
const tokenBlacklist = new Set();

const blacklistToken = (token) => tokenBlacklist.add(token);
const isBlacklisted  = (token) => tokenBlacklist.has(token);

// ── Middleware: verifyToken ───────────────────────────────────
const verifyToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Akses ditolak. Token tidak ditemukan.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (isBlacklisted(token)) {
      return res.status(401).json({
        success: false,
        message: 'Token tidak valid. Silakan login kembali.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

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

    req.user  = user;
    req.token = token;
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
    console.error('[middleware/Auth.verifyToken]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// ── Middleware: authorizeRoles ─────────────────────────────────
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

    next();
  };
};

module.exports = { verifyToken, authorizeRoles, blacklistToken };
