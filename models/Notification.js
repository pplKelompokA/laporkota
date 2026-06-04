const db = require('../config/db');
const { randomUUID } = require('crypto');

const Notification = {
  // Ambil notifikasi untuk user tertentu (terbaru dulu)
  getByUser: async (id_user, limit = 30) => {
    const query = `
      SELECT * FROM notifications
      WHERE id_user = ?
      ORDER BY created_at DESC
      LIMIT ?
    `;
    const [rows] = await db.query(query, [id_user, limit]);
    return rows;
  },

  // Hitung unread (status_baca = FALSE)
  getUnreadCount: async (id_user) => {
    const query = 'SELECT COUNT(*) as count FROM notifications WHERE id_user = ? AND status_baca = FALSE';
    const [rows] = await db.query(query, [id_user]);
    return rows[0]?.count || 0;
  },

  // Tandai satu notifikasi sebagai dibaca
  markAsRead: async (id_notifikasi, id_user) => {
    const query = 'UPDATE notifications SET status_baca = TRUE WHERE id_notifikasi = ? AND id_user = ?';
    const [result] = await db.query(query, [id_notifikasi, id_user]);
    return result.affectedRows > 0;
  },

  // Tandai semua notifikasi user sebagai dibaca
  markAllAsRead: async (id_user) => {
    const query = 'UPDATE notifications SET status_baca = TRUE WHERE id_user = ?';
    const [result] = await db.query(query, [id_user]);
    return result.affectedRows;
  },

  /**
   * Membuat notifikasi untuk semua user dengan role 'admin' & 'petugas'
   * Meng-generate id_notifikasi (UUID) dan melakukan bulk-insert ke tabel notifications.
   * Mengembalikan array { id_notifikasi, id_user } untuk keperluan emit via Socket.io.
   */
  createForRoles: async (judul, pesan, jenis = 'laporan_baru', id_laporan = null) => {
    const findUsersQuery = "SELECT id_user FROM users WHERE id_role IN ('admin','petugas')";
    const [users] = await db.query(findUsersQuery);
    
    if (!users || users.length === 0) return [];

    const now = new Date();
    const values = users.map(u => {
      const id_notifikasi = randomUUID();
      return [
        id_notifikasi,
        u.id_user,
        id_laporan,
        judul,
        pesan,
        jenis,
        false, // status_baca BOOLEAN
        now
      ];
    });

    const insertQuery = `
      INSERT INTO notifications
        (id_notifikasi, id_user, id_laporan, judul_notifikasi, pesan, jenis_notifikasi, status_baca, created_at)
      VALUES ?
    `;

    await db.query(insertQuery, [values]);

    return values.map(v => ({
      id_notifikasi: v[0],
      id_user: v[1]
    }));
  }
};

module.exports = Notification;