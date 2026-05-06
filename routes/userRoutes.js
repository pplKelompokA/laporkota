// routes/userRoutes.js
// Semua endpoint manajemen user (admin & petugas)
// Seluruh route di sini hanya bisa diakses oleh admin

const express = require('express');
const router  = express.Router();

const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  resetPassword,
  deleteUser,
} = require('../controllers/userController');

const { verifyToken, authorizeRoles } = require('../middleware/Auth');

// Semua route butuh login + hanya admin
const adminOnly = [verifyToken, authorizeRoles('admin')];

// ─────────────────────────────────────────────────────────────
//  Method  | URL                               | Deskripsi
// ─────────────────────────────────────────────────────────────
//  POST    | /api/users                        | Tambah user baru
//  GET     | /api/users                        | Daftar semua user
//  GET     | /api/users/:id_user               | Detail satu user
//  PUT     | /api/users/:id_user               | Update data user
//  PATCH   | /api/users/:id_user/status        | Aktif / nonaktif
//  PATCH   | /api/users/:id_user/reset-password| Reset password
//  DELETE  | /api/users/:id_user               | Hapus user
// ─────────────────────────────────────────────────────────────

router.post  ('/',                        ...adminOnly, createUser);
router.get   ('/',                        ...adminOnly, getAllUsers);
router.get   ('/:id_user',                ...adminOnly, getUserById);
router.put   ('/:id_user',                ...adminOnly, updateUser);
router.patch ('/:id_user/status',         ...adminOnly, updateUserStatus);
router.patch ('/:id_user/reset-password', ...adminOnly, resetPassword);
router.delete('/:id_user',                ...adminOnly, deleteUser);

module.exports = router;