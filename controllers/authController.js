// controllers/authController.js
// Handler untuk endpoint autentikasi: login, logout, getMe

const bcrypt = require('bcrypt');
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');
const { blacklistToken } = require('../middleware/Auth');

// ── Helper: buat JWT ──────────────────────────────────────────
const signToken = (user) => {
  return jwt.sign(
    {
      id_user: user.id_user,
      email:   user.email,
      role:    user.role,
    },
    process.env.JWT_SECRET,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '8h', // sesi 8 jam
    }
  );
};

// ── Helper: format data user untuk response (tanpa password) ──
const safeUser = (user) => ({
  id_user:    user.id_user,
  nama:       user.nama,
  email:      user.email,
  role:       user.role,
  status_akun: user.status_akun,
});

// ─────────────────────────────────────────────────────────────
// POST /api/auth/login
// Body: { email, password }
// Akses: publik (khusus admin & petugas yang punya akun)
// ─────────────────────────────────────────────────────────────
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // ── 1. Validasi input ──────────────────────────────────
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email dan password wajib diisi.',
      });
    }

    // ── 2. Cari user berdasarkan email ─────────────────────
    const user = await User.findByEmail(email.trim().toLowerCase());
    if (!user) {
      // Pesan sengaja dibuat generik agar tidak bocorkan info
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    // ── 3. Cek role — portal ini hanya untuk admin & petugas
    if (!['admin', 'petugas'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Akses ditolak. Portal ini hanya untuk Admin dan Petugas.',
      });
    }

    // ── 4. Cek status akun ─────────────────────────────────
    if (user.status_akun !== 'aktif') {
      return res.status(403).json({
        success: false,
        message: 'Akun Anda dinonaktifkan. Hubungi administrator.',
      });
    }

    // ── 5. Verifikasi password dengan bcrypt ───────────────
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email atau password salah.',
      });
    }

    // ── 6. Buat JWT ────────────────────────────────────────
    const token = signToken(user);

    res.status(200).json({
      success: true,
      message: `Selamat datang, ${user.nama}!`,
      data: {
        token,
        user: safeUser(user),
      },
    });

  } catch (error) {
    console.error('[authController.login]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// ─────────────────────────────────────────────────────────────
// POST /api/auth/logout
// Header: Authorization: Bearer <token>
// Akses: admin, petugas (harus sudah login)
// ─────────────────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    // req.token diset oleh middleware verifyToken
    blacklistToken(req.token);

    res.status(200).json({
      success: true,
      message: 'Berhasil logout.',
    });
  } catch (error) {
    console.error('[authController.logout]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/auth/me
// Header: Authorization: Bearer <token>
// Akses: admin, petugas (harus sudah login)
// Kegunaan: frontend cek siapa user yang sedang login
// ─────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
  try {
    // req.user sudah diisi oleh middleware verifyToken
    res.status(200).json({
      success: true,
      data: safeUser(req.user),
    });
  } catch (error) {
    console.error('[authController.getMe]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

module.exports = { login, logout, getMe };