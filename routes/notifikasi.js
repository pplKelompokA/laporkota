// routes/notificationRoutes.js
// PBI-07 — Endpoint REST notifikasi

const express = require('express');
const router  = express.Router();

const {
  getNotifications,
  markAsRead,
  markAllAsRead,
} = require('../controllers/notificationController');

const { verifyToken, authorizeRoles } = require('../middleware/auth');
// verifyToken  — memastikan user sudah login (JWT)
// authorizeRoles — membatasi akses berdasarkan role
//   Hanya admin & petugas yang punya notifikasi web (PBI-07)

// GET    /api/notifications           → ambil daftar + unread count
// PATCH  /api/notifications/read-all  → tandai semua dibaca
// PATCH  /api/notifications/:id/read  → tandai satu dibaca

router.get(
  '/',
  verifyToken,
  authorizeRoles('admin', 'petugas'),
  getNotifications
);

// PENTING: route statis /read-all harus di atas route dinamis /:id_notifikasi/read
router.patch(
  '/read-all',
  verifyToken,
  authorizeRoles('admin', 'petugas'),
  markAllAsRead
);

router.patch(
  '/:id_notifikasi/read',
  verifyToken,
  authorizeRoles('admin', 'petugas'),
  markAsRead
);

module.exports = router;