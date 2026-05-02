const db = require('../config/db');
const { randomUUID } = require('crypto');

const Notification = {
  // Ambil notifikasi untuk user tertentu (terbaru dulu)
  getByUser: (id_user, limit = 30) => {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT * FROM notifications
        WHERE id_user = ?
        ORDER BY created_at DESC
        LIMIT ?
      `;
      db.query(query, [id_user, limit], (err, results) => {
        if (err) return reject(err);
        resolve(results);
      });
    });
  },

  // Hitung unread (status_baca = FALSE)
  getUnreadCount: (id_user) => {
    return new Promise((resolve, reject) => {
      const query = 'SELECT COUNT(*) as count FROM notifications WHERE id_user = ? AND status_baca = FALSE';
      db.query(query, [id_user], (err, results) => {
        if (err) return reject(err);
        resolve(results[0]?.count || 0);
      });
    });
  },

  // Tandai satu notifikasi sebagai dibaca
  markAsRead: (id_notifikasi, id_user) => {
    return new Promise((resolve, reject) => {
      const query = 'UPDATE notifications SET status_baca = TRUE WHERE id_notifikasi = ? AND id_user = ?';
      db.query(query, [id_notifikasi, id_user], (err, results) => {
        if (err) return reject(err);
        resolve(results.affectedRows > 0);
      });
    });
  },

  // Tandai semua notifikasi user sebagai dibaca
  markAllAsRead: (id_user) => {
    return new Promise((resolve, reject) => {
      const query = 'UPDATE notifications SET status_baca = TRUE WHERE id_user = ?';
      db.query(query, [id_user], (err, results) => {
        if (err) return reject(err);
        resolve(results.affectedRows);
      });
    });
  },

  /**
   * Membuat notifikasi untuk semua user dengan role 'admin' & 'petugas'
   * Meng-generate id_notifikasi (UUID) dan melakukan bulk-insert ke tabel notifications.
   * Mengembalikan array { id_notifikasi, id_user } untuk keperluan emit via Socket.io.
   */
  createForRoles: (judul, pesan, jenis = 'laporan_baru', id_laporan = null) => {
    return new Promise((resolve, reject) => {
      const findUsersQuery = "SELECT id_user FROM users WHERE id_role IN ('admin','petugas')";
      db.query(findUsersQuery, (err, users) => {
        if (err) return reject(err);
        if (!users || users.length === 0) return resolve([]);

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

        db.query(insertQuery, [values], (err /*, result */) => {
          if (err) return reject(err);

          const createdNotifs = values.map(v => ({
            id_notifikasi: v[0],
            id_user: v[1]
          }));

          resolve(createdNotifs);
        });
      });
    });
  }
};

module.exports = Notification;