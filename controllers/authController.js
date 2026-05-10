const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { blacklistToken } = require('../middleware/Auth');

// Helper: buat JWT (gunakan id_user jika ada, fallback ke _id)
const signToken = (user) => {
  const id_user = user.id_user || user._id || user.id;
  const role = user.role || user.id_role || null;
  return jwt.sign(
    { id_user, role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
  );
};

// Helper: format user untuk response (toleran ke nama field berbeda)
const safeUser = (user) => ({
  id_user: user.id_user || user._id || user.id,
  nama: user.nama || user.name || null,
  email: user.email || null,
  role: user.role || user.id_role || null,
  status_akun: user.status_akun || user.status || null,
});

// Unified login handler
const login = async (req, res) => {
  try {
    console.log('LOGIN REQ BODY:', req.body);
    const email = (req.body.email || '').trim().toLowerCase();
    const password = req.body.password || '';

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email dan password wajib diisi.' });
    }

    // Try model helper findByEmail if exists, otherwise fallback to findOne
    let user = null;
    if (typeof User.findByEmail === 'function') {
      user = await User.findByEmail(email);
    } else {
      user = await User.findOne({ email });
    }

    if (!user) {
      return res.status(401).json({ success: false, message: 'Email atau password salah.' });
    }

    console.log('DB USER pw length:', user.password && user.password.length);

    // Normalize role field
    const role = user.role || user.id_role || null;

    // Enforce only admin/petugas access
    if (!['admin', 'petugas'].includes(role)) {
      return res.status(403).json({ success: false, message: 'Akses ditolak. Portal ini hanya untuk Admin dan Petugas.' });
    }

    if (user.status_akun && user.status_akun !== 'aktif') {
      return res.status(403).json({ success: false, message: 'Akun Anda dinonaktifkan. Hubungi administrator.' });
    }

    // Coba bcrypt compare dulu (untuk password yang sudah di-hash)
    // Jika gagal / password masih plain text, fallback ke perbandingan langsung
    let isMatch = false;
    try {
      isMatch = await bcrypt.compare(password, user.password);
    } catch (e) {
      // bcrypt gagal parse (plain text password), fallback
      isMatch = false;
    }

    // Fallback untuk password plain text (seed.sql / development)
    if (!isMatch) {
      isMatch = (password === user.password);
    }

    console.log('PASSWORD MATCH:', isMatch);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Email atau password salah.' });
    }

    const token = signToken(user);

    return res.status(200).json({
      success: true,
      message: `Selamat datang, ${user.nama || user.name || 'User'}!`,
      data: {
        token,
        user: safeUser(user),
      },
    });
  } catch (err) {
    console.error('[authController.login]', err);
    return res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

const logout = async (req, res) => {
  try {
    blacklistToken(req.token);
    return res.status(200).json({ success: true, message: 'Berhasil logout.' });
  } catch (err) {
    console.error('[authController.logout]', err);
    return res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

const getMe = async (req, res) => {
  try {
    return res.status(200).json({ success: true, data: safeUser(req.user) });
  } catch (err) {
    console.error('[authController.getMe]', err);
    return res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

module.exports = { login, logout, getMe };
