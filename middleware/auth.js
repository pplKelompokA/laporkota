<<<<<<< HEAD
const jwt = require("jsonwebtoken");
// Dummy Middleware untuk Bypass Login sementara
const verifyToken = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) return res.status(401).json({ message: "Token tidak ada" });

  try {
    const decoded = jwt.verify(token, "secret"); // sesuaikan
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ message: "Token tidak valid" });
  }
  // Kita pura-pura menganggap user yang sedang login adalah admin (agar lonceng notif jalan)
  req.user = { 
    id_user: 'USR-001', 
    role: 'admin' 
  };
  next();
=======
// middleware/auth.js
// Middleware autentikasi JWT + otorisasi berbasis role (RBAC)
// Dipakai oleh semua route yang butuh login: admin, petugas, warga

const jwt = require('jsonwebtoken');

// Catatan: Pastikan logika blacklistToken di bawah ini sudah di-import 
// atau didefinisikan di file ini sesuai kebutuhan backend-mu.
const tokenBlacklist = new Set(); 

const blacklistToken = (token) => {
  if (token) tokenBlacklist.add(token);
};

const verifyToken = (req, res, next) => {
  // Mengambil token dari header Authorization Bearer atau dari query param
  const token = req.headers['authorization']?.split(' ')[1] || req.query.token;

  if (!token) {
    return res.status(403).json({ success: false, message: 'Akses ditolak. Token tidak disediakan.' });
  }

  // Cek apakah token masuk dalam daftar blacklist
  if (tokenBlacklist.has(token)) {
    return res.status(401).json({ success: false, message: 'Sesi Anda telah berakhir. Silakan login kembali.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded;
    req.token = token; // Menyimpan raw token ke request agar bisa diblacklist saat logout
    next();
  } catch (err) {
    return res.status(401).json({ success: false, message: 'Sesi tidak valid atau kadaluwarsa.' });
  }
>>>>>>> df9ffc7bef48a9b4628e8f0f63e89f3ab49069d8
};

const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    // 1. Cek apakah data user hasil decode token ada
    if (!req.user || !req.user.role) {
      return res.status(403).json({ 
        success: false, 
        message: 'Akses ditolak. Informasi otorisasi tidak ditemukan.' 
      });
    }

    // 2. Cek apakah role user terdaftar di dalam kriteria role yang diizinkan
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