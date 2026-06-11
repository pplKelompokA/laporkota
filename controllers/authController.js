// controllers/authController.js
// Handler untuk endpoint autentikasi: login, logout, getMe, register, changePassword

const bcryptjs = require('bcryptjs'); // Tetap menggunakan bcryptjs agar aman di semua sistem operasi
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');
const LoginLog = require('../models/LoginLog');   // ← Model tracking log aktivitas login baru
const { blacklistToken } = require('../middleware/auth');

// ── Helper: ambil IP address dari request ────────────────────
const getIp = (req) =>
  (req.headers['x-forwarded-for'] || '').split(',')[0].trim()
  || req.socket?.remoteAddress
  || null;

// ── Helper: format data user untuk response ──
const safeUser = (user) => ({
  id_user:      user.id_user,
  nama:         user.nama,
  email:        user.email,
  nomor_whatsapp: user.no_hp,
  role:         user.role || user.id_role,
  status_akun:  user.status_akun,
});

// ─────────────────────────────────────────────────────────────
// POST /api/auth/register (Bawaan dari main tim untuk Warga)
// ─────────────────────────────────────────────────────────────
const register = async (req, res) => {
    try {
        const { 
            nama_lengkap, nomor_whatsapp, password, confirmPassword,
            nama, nomorWhatsApp, konfirmasiPassword
        } = req.body;

        const final_nama = nama_lengkap || nama;
        const final_whatsapp = nomor_whatsapp || nomorWhatsApp;
        const final_confirm = confirmPassword || konfirmasiPassword;

        if (!final_nama || !final_whatsapp || !password || !final_confirm) {
            return res.status(400).json({ success: false, message: "Semua field wajib diisi." });
        }

        if (password !== final_confirm) {
            return res.status(400).json({ success: false, message: "Konfirmasi password tidak cocok." });
        }

        const existingUser = await User.findByWhatsApp(final_whatsapp);
        if (existingUser) {
            return res.status(400).json({ success: false, message: "Nomor WhatsApp sudah terdaftar." });
        }

        const hashedPassword = await bcryptjs.hash(password, 10);

        await User.create({
            nama: final_nama,
            no_hp: final_whatsapp,
            password: hashedPassword
        });

        res.status(201).json({ success: true, message: "Registrasi berhasil! Silakan login." });
    } catch (err) {
        console.error('[authController.register]', err);
        res.status(500).json({ success: false, message: 'Kesalahan server.' });
    }
};

// ─────────────────────────────────────────────────────────────
// POST /api/auth/login (Gabungan: Email/WA + Login Log Tracking)
// ─────────────────────────────────────────────────────────────
const login = async (req, res) => {
    try {
        const { nomor_whatsapp, nomorWhatsApp, email, password } = req.body;
        const final_whatsapp = nomor_whatsapp || nomorWhatsApp;

        if (!final_whatsapp && !email) {
            return res.status(400).json({ success: false, message: "Email atau Nomor WhatsApp wajib diisi." });
        }
        if (!password) {
            return res.status(400).json({ success: false, message: "Password wajib diisi." });
        }

        let user = null;
        if (email) {
            user = await User.findByEmail(email.trim().toLowerCase());
        } else {
            user = await User.findByWhatsApp(final_whatsapp);
        }

        // ── Skenario Gagal 1: Kredensial / User Tidak Ditemukan ──
        if (!user) {
            await LoginLog.create({
                email: email ? email.trim().toLowerCase() : null,
                status: 'gagal',
                alasan_gagal: 'user_tidak_ditemukan',
                ip_address: getIp(req),
                user_agent: req.headers['user-agent'] || null,
            }).catch(() => {}); // catch dikosongkan agar kegagalan menulis log tidak memblokir respon client

            return res.status(401).json({ success: false, message: "Akun tidak terdaftar atau kredensial salah." });
        }

        // ── Skenario Gagal 2: Akun Ditemukan Tapi Berstatus Nonaktif ──
        if (user.status_akun && user.status_akun !== 'aktif') {
            await LoginLog.create({
                id_user: user.id_user,
                email: user.email,
                status: 'gagal',
                alasan_gagal: 'akun_nonaktif',
                ip_address: getIp(req),
                user_agent: req.headers['user-agent'] || null,
            }).catch(() => {});

            return res.status(403).json({ success: false, message: "Akun Anda dinonaktifkan. Hubungi administrator." });
        }

        // ── Skenario Gagal 3: Password Tidak Cocok ──
        const isMatch = await bcryptjs.compare(password, user.password);
        if (!isMatch) {
            await LoginLog.create({
                id_user: user.id_user,
                email: user.email,
                status: 'gagal',
                alasan_gagal: 'password_salah',
                ip_address: getIp(req),
                user_agent: req.headers['user-agent'] || null,
            }).catch(() => {});

            return res.status(401).json({ success: false, message: "Email atau password salah." });
        }

        // ── Skenario Sukses: Tulis Log Login Berhasil ──
        LoginLog.create({
            id_user: user.id_user,
            email: user.email,
            status: 'berhasil',
            ip_address: getIp(req),
            user_agent: req.headers['user-agent'] || null,
        }).catch(() => {});

        // Payload JWT disesuaikan untuk kebutuhan frontend tim & lokal
        const token = jwt.sign(
            { 
                id_user: user.id_user, 
                id: user.id_user, 
                nama: user.nama, 
                email: user.email,
                role: user.role || user.id_role 
            },
            process.env.JWT_SECRET || "secret",
            { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
        );

        res.status(200).json({
            success: true,
            message: `Selamat datang, ${user.nama}!`,
            token,
            user: {
                id: user.id_user,
                id_user: user.id_user,
                nama: user.nama,
                nomor_whatsapp: user.no_hp,
                role: user.role || user.id_role,
                status_akun: user.status_akun
            },
            data: {
                token,
                user: safeUser(user)
            }
        });

    } catch (err) {
        console.error('[authController.login]', err);
        res.status(500).json({ success: false, message: 'Kesalahan server.' });
    }
};

// ─────────────────────────────────────────────────────────────
// POST /api/auth/logout
// ─────────────────────────────────────────────────────────────
const logout = async (req, res) => {
  try {
    blacklistToken(req.token);
    res.status(200).json({ success: true, message: 'Berhasil logout.' });
  } catch (error) {
    console.error('[authController.logout]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/auth/me
// ─────────────────────────────────────────────────────────────
const getMe = async (req, res) => {
    try {
        const idToSearch = req.user.id_user || req.user.id;
        let userData = req.user;
        
        if (User.findById) {
            const freshUser = await User.findById(idToSearch);
            if (freshUser) userData = freshUser;
        }

        res.status(200).json({
            success: true,
            user: safeUser(userData),
            data: safeUser(userData)
        });
    } catch (error) {
        console.error('[authController.getMe]', error);
        res.status(500).json({ success: false, message: 'Kesalahan server.' });
    }
};

// ─────────────────────────────────────────────────────────────
// PATCH /api/auth/change-password
// ─────────────────────────────────────────────────────────────
const changePassword = async (req, res) => {
  try {
    const { current_password, new_password, confirm_password } = req.body;
    const id_user = req.user.id_user || req.user.id; 

    if (!current_password || !new_password || !confirm_password) {
      return res.status(400).json({ success: false, message: 'Semua field password wajib diisi.' });
    }

    if (new_password !== confirm_password) {
      return res.status(400).json({ success: false, message: 'Password baru dan konfirmasi tidak cocok.' });
    }

    const isStrong = new_password.length >= 8 && /[a-zA-Z]/.test(new_password) && /\d/.test(new_password);
    if (!isStrong) {
      return res.status(400).json({ success: false, message: 'Password baru minimal 8 karakter (huruf & angka).' });
    }

    const userWithPassword = await User.findByEmail(req.user.email);
    if (!userWithPassword) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    const isCurrentValid = await bcryptjs.compare(current_password, userWithPassword.password);
    if (!isCurrentValid) {
      return res.status(401).json({ success: false, message: 'Password saat ini salah.' });
    }

    const isSameAsOld = await bcryptjs.compare(new_password, userWithPassword.password);
    if (isSameAsOld) {
      return res.status(400).json({ success: false, message: 'Password baru tidak boleh sama dengan yang lama.' });
    }

    const salt = await bcryptjs.genSalt(10);
    const hashedNew = await bcryptjs.hash(new_password, salt);
    await User.update(id_user, { password: hashedNew });

    blacklistToken(req.token);

    res.status(200).json({ success: true, message: 'Password berhasil diubah. Silakan login kembali.' });

  } catch (error) {
    console.error('[authController.changePassword]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

module.exports = { register, login, logout, getMe, changePassword };