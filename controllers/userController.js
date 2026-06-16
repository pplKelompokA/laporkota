// controllers/userController.js
// Handler untuk manajemen user: tambah admin/petugas, lihat daftar,
// edit data, ubah status akun, reset password, hapus user.
// Semua endpoint hanya bisa diakses oleh admin (diproteksi di route).

const bcrypt = require('bcryptjs');
const User   = require('../models/User');

// ── Helper: buat ID user unik ─────────────────────────────────
// Format: USR-ADMIN-XXXXXX atau USR-PETUGAS-XXXXXX
const generateUserId = (role) => {
  const tag    = role === 'admin' ? 'ADMIN' : 'PETUGAS';
  const suffix = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `USR-${tag}-${suffix}`;
};

// ── Helper: format data user yang aman (tanpa password) ───────
const safeUser = (u) => ({
  id_user:    u.id_user,
  nama:       u.nama,
  email:      u.email,
  no_hp:      u.no_hp    || null,
  alamat:     u.alamat   || null,
  role:       u.role,
  status_akun: u.status_akun,
  created_at: u.created_at,
  updated_at: u.updated_at,
});

// ── Validasi password ─────────────────────────────────────────
// Min 8 karakter, kombinasi huruf dan angka
const isValidPassword = (pw) => pw && pw.length >= 8 && /[a-zA-Z]/.test(pw) && /\d/.test(pw);

// ── Validasi email ────────────────────────────────────────────
const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

// =============================================================
// POST /api/users
// Tambah user admin atau petugas baru.
// Body: { nama, email, password, role, no_hp?, alamat? }
// Akses: admin only
// =============================================================
const createUser = async (req, res) => {
  try {
    const { nama, email, password, role, no_hp, alamat } = req.body;

    // ── 1. Validasi field wajib ──────────────────────────────
    const missing = [];
    if (!nama?.trim())     missing.push('nama');
    if (!email?.trim())    missing.push('email');
    if (!password)         missing.push('password');
    if (!role)             missing.push('role');

    if (missing.length > 0) {
      return res.status(400).json({
        success: false,
        message: `Field berikut wajib diisi: ${missing.join(', ')}.`,
      });
    }

    // ── 2. Validasi format email ─────────────────────────────
    if (!isValidEmail(email.trim())) {
      return res.status(400).json({
        success: false,
        message: 'Format email tidak valid.',
      });
    }

    // ── 3. Validasi role — hanya boleh 'admin' atau 'petugas'
    if (!['admin', 'petugas'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Role tidak valid. Pilih 'admin' atau 'petugas'.",
      });
    }

    // ── 4. Validasi kekuatan password ────────────────────────
    if (!isValidPassword(password)) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 8 karakter dan harus mengandung huruf serta angka.',
      });
    }

    // ── 5. Cek email tidak duplikat ──────────────────────────
    const emailTaken = await User.isEmailTaken(email.trim().toLowerCase());
    if (emailTaken) {
      return res.status(409).json({
        success: false,
        message: 'Email sudah digunakan oleh akun lain.',
      });
    }

    // ── 6. Ambil id_role dari DB ─────────────────────────────
    const id_role = await User.getRoleId(role);
    if (!id_role) {
      return res.status(500).json({
        success: false,
        message: 'Role tidak ditemukan di database.',
      });
    }

    // ── 7. Hash password ─────────────────────────────────────
    const hashedPassword = await bcrypt.hash(password, 10);

    // ── 8. Buat user ─────────────────────────────────────────
    const id_user = generateUserId(role);
    await User.create({
      id_user,
      id_role,
      nama:     nama.trim(),
      email:    email.trim().toLowerCase(),
      password: hashedPassword,
      no_hp:    no_hp?.trim()  || null,
      alamat:   alamat?.trim() || null,
    });

    // ── 9. Ambil data user yang baru dibuat untuk response ───
    const newUser = await User.findById(id_user);

    res.status(201).json({
      success: true,
      message: `Akun ${role} berhasil dibuat.`,
      data: safeUser(newUser),
    });

  } catch (error) {
    console.error('[userController.createUser]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// =============================================================
// GET /api/users
// Ambil daftar semua user admin & petugas.
// Query params: ?role=admin|petugas  &status=aktif|nonaktif
// Akses: admin only
// =============================================================
const getAllUsers = async (req, res) => {
  try {
    const { role, status } = req.query;

    // Validasi query param role jika dikirim
    if (role && !['admin', 'petugas'].includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Parameter role tidak valid. Gunakan 'admin' atau 'petugas'.",
      });
    }

    // Validasi query param status jika dikirim
    if (status && !['aktif', 'nonaktif'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Parameter status tidak valid. Gunakan 'aktif' atau 'nonaktif'.",
      });
    }

    const users = await User.getAll({ role, status });

    res.json({
      success: true,
      total:   users.length,
      data:    users.map(safeUser),
    });

  } catch (error) {
    console.error('[userController.getAllUsers]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// =============================================================
// GET /api/users/:id_user
// Ambil detail satu user berdasarkan ID.
// Akses: admin only
// =============================================================
const getUserById = async (req, res) => {
  try {
    const { id_user } = req.params;
    const user = await User.findById(id_user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User tidak ditemukan.',
      });
    }

    // Pastikan hanya admin & petugas yang bisa dilihat
    if (!['admin', 'petugas'].includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'User ini tidak dapat dikelola melalui endpoint ini.',
      });
    }

    res.json({ success: true, data: safeUser(user) });

  } catch (error) {
    console.error('[userController.getUserById]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// =============================================================
// PUT /api/users/:id_user
// Update data user (nama, email, no_hp, alamat).
// Body: { nama?, email?, no_hp?, alamat? }
// Akses: admin only
// =============================================================
const updateUser = async (req, res) => {
  try {
    const { id_user } = req.params;
    const { nama, email, no_hp, alamat } = req.body;

    // Cek user ada
    const existing = await User.findById(id_user);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    if (!['admin', 'petugas'].includes(existing.role)) {
      return res.status(403).json({
        success: false,
        message: 'User ini tidak dapat dikelola melalui endpoint ini.',
      });
    }

    // Validasi format email jika dikirim
    if (email !== undefined) {
      if (!isValidEmail(email.trim())) {
        return res.status(400).json({ success: false, message: 'Format email tidak valid.' });
      }
      const emailTaken = await User.isEmailTaken(email.trim().toLowerCase(), id_user);
      if (emailTaken) {
        return res.status(409).json({ success: false, message: 'Email sudah digunakan oleh akun lain.' });
      }
    }

    const updateData = {};
    if (nama  !== undefined) updateData.nama  = nama.trim();
    if (email !== undefined) updateData.email = email.trim().toLowerCase();
    if (no_hp !== undefined) updateData.no_hp = no_hp.trim() || null;
    if (alamat !== undefined) updateData.alamat = alamat.trim() || null;
    if (req.body.password !== undefined && req.body.password !== "") {
      if (!isValidPassword(req.body.password)) {
        return res.status(400).json({
          success: false,
          message: 'Password minimal 8 karakter dan harus mengandung huruf serta angka.',
        });
      }
      updateData.password = await bcrypt.hash(req.body.password, 10);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ success: false, message: 'Tidak ada data yang diubah.' });
    }

    await User.update(id_user, updateData);
    const updated = await User.findById(id_user);

    res.json({
      success: true,
      message: 'Data user berhasil diperbarui.',
      data: safeUser(updated),
    });

  } catch (error) {
    console.error('[userController.updateUser]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// =============================================================
// PATCH /api/users/:id_user/status
// Aktifkan atau nonaktifkan akun user.
// Body: { status_akun: 'aktif' | 'nonaktif' }
// Akses: admin only
// =============================================================
// =============================================================
// PATCH /api/users/:id_user/status
// Aktifkan atau nonaktifkan akun user.
// =============================================================
const updateUserStatus = async (req, res) => {
  try {
    const { id_user }     = req.params;
    const { status_akun } = req.body;

    if (!['aktif', 'nonaktif'].includes(status_akun)) {
      return res.status(400).json({ success: false, message: "status_akun harus 'aktif' atau 'nonaktif'." });
    }

    const existing = await User.findById(id_user);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    // 1. Cegah admin menonaktifkan dirinya sendiri
    if (id_user === req.user.id_user && status_akun === 'nonaktif') {
      return res.status(400).json({ success: false, message: 'Anda tidak dapat menonaktifkan akun Anda sendiri.' });
    }

    // 2. CEGAH SISTEM TERKUNCI: Pastikan minimal ada 1 admin aktif tersisa
    if (existing.role === 'admin' && status_akun === 'nonaktif') {
      const activeAdmins = await User.getAll({ role: 'admin', status: 'aktif' });
      if (activeAdmins.length <= 1) {
        return res.status(400).json({ 
          success: false, 
          message: 'Tindakan ditolak. Harus ada minimal satu Admin aktif di dalam sistem.' 
        });
      }
    }

    await User.update(id_user, { status_akun });

    res.json({
      success: true,
      message: `Akun berhasil ${status_akun === 'aktif' ? 'diaktifkan' : 'dinonaktifkan'}.`,
      data: { id_user, status_akun },
    });

  } catch (error) {
    console.error('[userController.updateUserStatus]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// =============================================================
// PATCH /api/users/:id_user/reset-password
// Reset password user oleh admin.
// Body: { new_password }
// Akses: admin only
// =============================================================
const resetPassword = async (req, res) => {
  try {
    const { id_user }     = req.params;
    const { new_password } = req.body;

    if (!new_password) {
      return res.status(400).json({ success: false, message: 'new_password wajib diisi.' });
    }

    if (!isValidPassword(new_password)) {
      return res.status(400).json({
        success: false,
        message: 'Password minimal 8 karakter dan harus mengandung huruf serta angka.',
      });
    }

    const existing = await User.findById(id_user);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    const hashed = await bcrypt.hash(new_password, 10);
    await User.update(id_user, { password: hashed });

    res.json({ success: true, message: 'Password berhasil direset.' });

  } catch (error) {
    console.error('[userController.resetPassword]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

// =============================================================
// DELETE /api/users/:id_user
// Hapus user secara permanen.
// Akses: admin only
// =============================================================
// =============================================================
// DELETE /api/users/:id_user
// Hapus user secara permanen.
// =============================================================
const deleteUser = async (req, res) => {
  try {
    const { id_user } = req.params;

    // 1. Cegah admin hapus dirinya sendiri
    if (id_user === req.user.id_user) {
      return res.status(400).json({ success: false, message: 'Anda tidak dapat menghapus akun Anda sendiri.' });
    }

    const existing = await User.findById(id_user);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'User tidak ditemukan.' });
    }

    if (!['admin', 'petugas'].includes(existing.role)) {
      return res.status(403).json({ success: false, message: 'User ini tidak dapat dihapus melalui endpoint ini.' });
    }

    // 2. CEGAH SISTEM TERKUNCI: Cek jika yang dihapus adalah admin aktif terakhir
    if (existing.role === 'admin' && existing.status_akun === 'aktif') {
      const activeAdmins = await User.getAll({ role: 'admin', status: 'aktif' });
      if (activeAdmins.length <= 1) {
        return res.status(400).json({ 
          success: false, 
          message: 'Tindakan ditolak. Tidak dapat menghapus satu-satunya Admin aktif di sistem.' 
        });
      }
    }

    await User.delete(id_user);

    res.json({ success: true, message: 'Akun berhasil dihapus.' });

  } catch (error) {
    console.error('[userController.deleteUser]', error);
    res.status(500).json({ success: false, message: 'Kesalahan server.' });
  }
};

module.exports = {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  updateUserStatus,
  resetPassword,
  deleteUser,
};