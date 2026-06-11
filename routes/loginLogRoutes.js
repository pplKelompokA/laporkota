// routes/loginLogRoutes.js
// Endpoint log aktivitas login — hanya admin

const express = require('express');
const router  = express.Router();

const { getLogs, getStats }            = require('../controllers/loginLogController');
const { verifyToken, authorizeRoles }  = require('../middleware/auth');

const adminOnly = [verifyToken, authorizeRoles('admin')];

// ─────────────────────────────────────────────────────────────
//  Method | URL                     | Deskripsi
// ─────────────────────────────────────────────────────────────
//  GET    | /api/login-logs         | Daftar log + filter + pagination
//  GET    | /api/login-logs/stats   | Statistik ringkasan
// ─────────────────────────────────────────────────────────────

// PENTING: route statis /stats harus di atas route dinamis
router.get('/stats', ...adminOnly, getStats);
router.get('/',      ...adminOnly, getLogs);

module.exports = router;