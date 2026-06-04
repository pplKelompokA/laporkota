<<<<<<< HEAD
// controllers/authController.js
// Handler untuk endpoint autentikasi: login, logout, getMe, changePassword

const bcrypt = require('bcryptjs'); // Menggunakan bcryptjs agar seragam dengan package instalasi backend
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');
const { blacklistToken } = require('../middleware/auth');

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
=======
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const register = async (req, res) => {
    try {
        const { 
            nama_lengkap, 
            nomor_whatsapp, 
            password, 
            confirmPassword,
            nama,
            nomorWhatsApp,
            konfirmasiPassword
        } = req.body;

        const final_nama = nama_lengkap || nama;
        const final_whatsapp = nomor_whatsapp || nomorWhatsApp;
        const final_confirm = confirmPassword || konfirmasiPassword;

        if (!final_nama || !final_whatsapp || !password || !final_confirm) {
            return res.status(400).json({ message: "Semua field wajib diisi." });
        }

        if (password !== final_confirm) {
            return res.status(400).json({ message: "Konfirmasi password tidak cocok." });
        }

        const existingUser = await User.findByWhatsApp(final_whatsapp);
        if (existingUser) {
            return res.status(400).json({ message: "Nomor WhatsApp sudah terdaftar." });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await User.create({
            nama: final_nama,
            no_hp: final_whatsapp,
            password: hashedPassword
        });

        res.status(201).json({ success: true, message: "Registrasi berhasil! Silakan login." });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const login = async (req, res) => {
    try {
        const { nomor_whatsapp, nomorWhatsApp, email, password } = req.body;
        const final_whatsapp = nomor_whatsapp || nomorWhatsApp;

        if (!final_whatsapp && !email) {
            return res.status(400).json({ message: "Email atau Nomor WhatsApp wajib diisi." });
        }
        if (!password) {
            return res.status(400).json({ message: "Password wajib diisi." });
        }

        let user = null;
        if (email) {
            user = await User.findByEmail(email);
        } else {
            user = await User.findByWhatsApp(final_whatsapp);
        }

        if (!user) {
            return res.status(400).json({ message: "Akun tidak terdaftar." });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "Password salah." });
        }

        const token = jwt.sign(
            { id: user.id_user, nama: user.nama, role: user.id_role },
            process.env.JWT_SECRET || "secret",
            { expiresIn: "1d" }
        );

        res.json({
            success: true,
            token,
            user: {
                id: user.id_user,
                nama: user.nama,
                nomor_whatsapp: user.no_hp,
                role: user.id_role
            }
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
>>>>>>> origin/main
};

// ─────────────────────────────────────────────────────────────
// GET /api/auth/me
// Header: Authorization: Bearer <token>
// Akses: admin, petugas (harus sudah login)
// Kegunaan: frontend cek siapa user yang sedang login
// ─────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
<<<<<<< HEAD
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

// ─────────────────────────────────────────────────────────────
// PATCH /api/auth/change-password
// Ganti password akun sendiri. Butuh verifikasi password lama.
// Body : { current_password, new_password, confirm_password }
// Akses: admin & petugas (sudah login)
// ─────────────────────────────────────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;
    const { id_user } = req.user; // dari middleware verifyToken

    // ── 1. Validasi semua field wajib ada ──────────────────
    if (!current_password || !new_password || !confirm_password) {
      return res.status(400).json({
        success: false,
        message: 'current_password, new_password, dan confirm_password wajib diisi.',
      });
    }

    // ── 2. new_password & confirm_password harus cocok ─────
    if (new_password !== confirm_password) {
      return res.status(400).json({
        success: false,
        message: 'new_password dan confirm_password tidak cocok.',
      });
    }

    // ── 3. Validasi kekuatan password baru ─────────────────
    // Min 8 karakter, harus ada huruf dan angka
    const isStrong = new_password.length >= 8
      && /[a-zA-Z]/.test(new_password)
      && /\d/.test(new_password);

    if (!isStrong) {
      return res.status(400).json({
        success: false,
        message: 'Password baru minimal 8 karakter dan harus mengandung huruf serta angka.',
      });
    }

    // ── 4. Ambil data user beserta hash password dari DB ───
    // findById tidak menyertakan password, jadi kita panggil via email user aktif
    const userWithPassword = await User.findByEmail(req.user.email);
    if (!userWithPassword) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    // ── 5. Verifikasi password lama ────────────────────────
    const isCurrentValid = await bcrypt.compare(current_password, userWithPassword.password);
    if (!isCurrentValid) {
      return res.status(401).json({
        success: false,
        message: 'Password saat ini salah.',
      });
    }

    // ── 6. Cek password baru tidak boleh sama dengan yang lama ───
    const isSameAsOld = await bcrypt.compare(new_password, userWithPassword.password);
    if (isSameAsOld) {
      return res.status(400).json({
        success: false,
        message: 'Password baru tidak boleh sama dengan password saat ini.',
      });
    }

    // ── 7. Hash password baru & simpan ke DB ───────────────
    const salt = await bcrypt.genSalt(10);
    const hashedNew = await bcrypt.hash(new_password, salt);
    await User.update(id_user, { password: hashedNew });

    // ── 8. Blacklist token saat ini — paksa login ulang ────
    blacklistToken(req.token);

    res.status(200).json({
      success: true,
      message: 'Password berhasil diubah. Silakan login kembali.',
    });

  } catch (error) {
    console.error('[authController.changePassword]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

module.exports = { login, logout, getMe, changePassword };
=======
    try {
        const user = await User.findById(req.user.id);
        res.json({ success: true, user });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    register,
    login,
    getMe
};
>>>>>>> origin/main
