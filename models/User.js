// models/User.js
// Model user untuk autentikasi — query ke tabel users & roles

const db = require('../config/database');

const User = {
  /**
   * Cari user berdasarkan email.
   * Dipakai di authController saat proses login.
   * Sekaligus JOIN ke tabel roles untuk mendapatkan nama_role.
   *
   * @param {string} email
   * @returns {Object|null} row user beserta nama_role, atau null jika tidak ditemukan
   */
  findByEmail: async (email) => {
    const [[row]] = await db.query(
      `SELECT
         u.id_user,
         u.nama,
         u.email,
         u.password,
         u.status_akun,
         r.nama_role  AS role
       FROM  users u
       JOIN  roles r ON u.id_role = r.id_role
       WHERE u.email = ?
       LIMIT 1`,
      [email]
    );
    return row || null;
  },

  /**
   * Cari user berdasarkan id_user.
   * Dipakai di middleware verifyToken untuk validasi token.
   * Password TIDAK disertakan untuk keamanan.
   *
   * @param {string} id_user
   * @returns {Object|null}
   */
  findById: async (id_user) => {
    const [[row]] = await db.query(
      `SELECT
         u.id_user,
         u.nama,
         u.email,
         u.no_hp,
         u.status_akun,
         r.nama_role AS role
       FROM  users u
       JOIN  roles r ON u.id_role = r.id_role
       WHERE u.id_user = ?
       LIMIT 1`,
      [id_user]
    );
    return row || null;
  },
};

module.exports = User;