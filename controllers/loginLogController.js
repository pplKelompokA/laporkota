// controllers/loginLogController.js
// Handler endpoint log aktivitas login — hanya untuk admin

const LoginLog = require('../models/LoginLog');

// ─────────────────────────────────────────────────────────────
// GET /api/login-logs
// Ambil daftar log login dengan filter + pagination.
//
// Query params:
//   status    — 'berhasil' | 'gagal'
//   email     — partial match email
//   id_user   — filter by user tertentu
//   date_from — 'YYYY-MM-DD'
//   date_to   — 'YYYY-MM-DD'
//   page      — nomor halaman (default: 1)
//   limit     — jumlah per halaman (default: 20, max: 100)
//
// Akses: admin only
// ─────────────────────────────────────────────────────────────
const getLogs = async (req, res) => {
  try {
    const {
      status, email, id_user,
      date_from, date_to,
      page  = '1',
      limit = '20',
    } = req.query;

    // ── Validasi status ────────────────────────────────────
    if (status && !['berhasil', 'gagal'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Parameter status tidak valid. Gunakan 'berhasil' atau 'gagal'.",
      });
    }

    // ── Validasi date format ───────────────────────────────
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (date_from && !dateRegex.test(date_from)) {
      return res.status(400).json({ success: false, message: 'Format date_from harus YYYY-MM-DD.' });
    }
    if (date_to && !dateRegex.test(date_to)) {
      return res.status(400).json({ success: false, message: 'Format date_to harus YYYY-MM-DD.' });
    }

    // ── Validasi & clamp limit ─────────────────────────────
    const parsedLimit = Math.min(Math.max(parseInt(limit, 10) || 20, 1), 100);
    const parsedPage  = Math.max(parseInt(page, 10) || 1, 1);

    const result = await LoginLog.getAll({
      status,
      id_user,
      email,
      date_from,
      date_to,
      page:  parsedPage,
      limit: parsedLimit,
    });

    res.json({
      success: true,
      ...result,
      limit: parsedLimit,
    });

  } catch (error) {
    console.error('[loginLogController.getLogs]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// ─────────────────────────────────────────────────────────────
// GET /api/login-logs/stats
// Ambil ringkasan statistik login untuk ditampilkan di dashboard.
// Akses: admin only
// ─────────────────────────────────────────────────────────────
const getStats = async (req, res) => {
  try {
    const stats = await LoginLog.getStats();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('[loginLogController.getStats]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

module.exports = { getLogs, getStats };