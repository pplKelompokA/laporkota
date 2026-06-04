<<<<<<< HEAD
// models/User.js
// Model user — query ke tabel users & roles
// Mencakup: autentikasi + manajemen user (create, read, update, delete)

const db = require('../config/db'); // Sesuaikan jika namamu db.js: require('../config/db')

const User = {

  // ── READ ──────────────────────────────────────────────────

  findByEmail: async (email) => {
    const [[row]] = await db.query(
      `SELECT u.id_user, u.nama, u.email, u.password, u.status_akun,
              r.nama_role AS role
       FROM   users u
       JOIN   roles r ON u.id_role = r.id_role
       WHERE  u.email = ?
       LIMIT  1`,
      [email]
    );
    return row || null;
  },

  findById: async (id_user) => {
    const [[row]] = await db.query(
      `SELECT u.id_user, u.nama, u.email, u.no_hp, u.status_akun,
              r.nama_role AS role
       FROM   users u
       JOIN   roles r ON u.id_role = r.id_role
       WHERE  u.id_user = ?
       LIMIT  1`,
      [id_user]
    );
    return row || null;
  },

  getAll: async (filters = {}) => {
    let sql = `
      SELECT u.id_user, u.nama, u.email, u.no_hp, u.alamat,
             u.status_akun, r.nama_role AS role,
             u.created_at, u.updated_at
      FROM   users u
      JOIN   roles r ON u.id_role = r.id_role
      WHERE  r.nama_role IN ('admin', 'petugas')
    `;
    const params = [];

    if (filters.role) {
      sql += ' AND r.nama_role = ?';
      params.push(filters.role);
    }
    if (filters.status) {
      sql += ' AND u.status_akun = ?';
      params.push(filters.status);
    }

    sql += ' ORDER BY u.created_at DESC';
    const [rows] = await db.query(sql, params);
    return rows;
  },

  isEmailTaken: async (email, excludeId = null) => {
    const query  = excludeId
      ? 'SELECT id_user FROM users WHERE email = ? AND id_user != ? LIMIT 1'
      : 'SELECT id_user FROM users WHERE email = ? LIMIT 1';
    const params = excludeId ? [email, excludeId] : [email];
    const [[row]] = await db.query(query, params);
    return !!row;
  },

  getRoleId: async (nama_role) => {
    const [[row]] = await db.query(
      'SELECT id_role FROM roles WHERE nama_role = ? LIMIT 1',
      [nama_role]
    );
    return row?.id_role || null;
  },

  // ── CREATE ────────────────────────────────────────────────

  create: async ({ id_user, id_role, nama, email, password, no_hp = null, alamat = null }) => {
    const [result] = await db.query(
      `INSERT INTO users
         (id_user, id_role, nama, email, password, no_hp, alamat, status_akun)
       VALUES (?, ?, ?, ?, ?, ?, ?, 'aktif')`,
      [id_user, id_role, nama, email, password, no_hp, alamat]
    );
    return result.affectedRows > 0;
  },

  // ── UPDATE ────────────────────────────────────────────────

  update: async (id_user, data) => {
    const fields = [];
    const params = [];

    if (data.nama        !== undefined) { fields.push('nama = ?');        params.push(data.nama); }
    if (data.email       !== undefined) { fields.push('email = ?');       params.push(data.email); }
    if (data.no_hp       !== undefined) { fields.push('no_hp = ?');       params.push(data.no_hp); }
    if (data.alamat      !== undefined) { fields.push('alamat = ?');      params.push(data.alamat); }
    if (data.status_akun !== undefined) { fields.push('status_akun = ?'); params.push(data.status_akun); }
    if (data.password    !== undefined) { fields.push('password = ?');    params.push(data.password); }

    if (fields.length === 0) return false;

    params.push(id_user);
    const [result] = await db.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id_user = ?`,
      params
    );
    return result.affectedRows > 0;
  },

  // ── DELETE ────────────────────────────────────────────────

  delete: async (id_user) => {
    const [result] = await db.query(
      'DELETE FROM users WHERE id_user = ?',
      [id_user]
    );
    return result.affectedRows > 0;
  }
=======
const db = require("../database/database");

const User = {
    create: async (userData) => {
        const { nama, no_hp, password } = userData;
        const id_user = "USR-" + Date.now();
        const query = "INSERT INTO users (id_user, nama, no_hp, password) VALUES (?, ?, ?, ?)";
        await db.query(query, [id_user, nama, no_hp, password]);
        return { id: id_user, nama, no_hp };
    },

    findByWhatsApp: async (no_hp) => {
        const [rows] = await db.query("SELECT * FROM users WHERE no_hp = ?", [no_hp]);
        return rows[0];
    },

    findByEmail: async (email) => {
        const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
        return rows[0];
    },

    findById: async (id) => {
        const [rows] = await db.query(
            "SELECT id_user AS id, nama, no_hp, id_role AS role, created_at FROM users WHERE id_user = ?",
            [id]
        );
        return rows[0];
    }
>>>>>>> origin/main
};

module.exports = User;
