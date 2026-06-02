// routes/authRoutes.js
// Endpoint autentikasi untuk portal Admin & Petugas

const express    = require('express');
const router     = express.Router();
const rateLimit  = require('express-rate-limit');

const { login, logout, getMe, changePassword } = require('../controllers/authController');
const { verifyToken, authorizeRoles } = require('../middleware/auth'); // Diseragamkan menggunakan 'auth' huruf kecil

// ── Rate limiter: proteksi brute-force login ──────────────────
// Max 10 percobaan login per IP per 15 menit
const loginLimiter = rateLimit({
  windowMs:         15 * 60 * 1000, // 15 menit
  max:              10,
  standardHeaders:  true,
  legacyHeaders:    false,
  message: {
    success: false,
    message: 'Terlalu banyak percobaan login. Coba lagi dalam 15 menit.',
  },
});

// ─────────────────────────────────────────────────────────────
// POST   /api/auth/login           → login (publik, ada rate limiter)
// POST   /api/auth/logout          → logout (butuh token)
// GET    /api/auth/me              → info user yg login (butuh token)
// PATCH  /api/auth/change-password → ganti password (butuh token)
// ─────────────────────────────────────────────────────────────

router.post(
  '/login',
  loginLimiter,
  login
);

router.post(
  '/logout',
  verifyToken,
  authorizeRoles('admin', 'petugas'),
  logout
);

router.get(
  '/me',
  verifyToken,
  authorizeRoles('admin', 'petugas'),
  getMe
);

router.patch(
  '/change-password',
  verifyToken,
  authorizeRoles('admin', 'petugas'),
  changePassword
);

module.exports = router;