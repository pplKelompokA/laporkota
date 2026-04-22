const db = require('../config/db'); // Pastikan path ke koneksi database kamu benar

const Notification = {
  /**
   * Mengambil notifikasi untuk user tertentu
   */
  getByUser: (id_user, limit = 30) => {
    return new Promise((resolve, reject) => {
      const query = `
        SELECT * FROM notifikasi 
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

  /**
   * Menghitung jumlah notifikasi yang belum dibaca (status_baca = 0)
   */
  getUnreadCount: (id_user) => {
    return new Promise((resolve, reject) => {
      const query = 'SELECT COUNT(*) as count FROM notifikasi WHERE id_user = ? AND status_baca = 0';
      db.query(query, [id_user], (err, results) => {
        if (err) return reject(err);
        resolve(results[0].count);
      });
    });
  },

  /**
   * Tandai satu notifikasi sebagai dibaca
   */
  markAsRead: (id_notifikasi, id_user) => {
    return new Promise((resolve, reject) => {
      const query = 'UPDATE notifikasi SET status_baca = 1 WHERE id_notifikasi = ? AND id_user = ?';
      db.query(query, [id_notifikasi, id_user], (err, results) => {
        if (err) return reject(err);
        resolve(results.affectedRows > 0);
      });
    });
  },

  /**
   * Tandai semua notifikasi user sebagai dibaca
   */
  markAllAsRead: (id_user) => {
    return new Promise((resolve, reject) => {
      const query = 'UPDATE notifikasi SET status_baca = 1 WHERE id_user = ?';
      db.query(query, [id_user], (err, results) => {
        if (err) return reject(err);
        resolve(results.affectedRows);
      });
    });
  },

  /**
   * Membuat notifikasi untuk semua user dengan role admin & petugas
   * Digunakan saat ada laporan baru masuk
   */
  createForRoles: (judul, pesan, jenis, id_laporan) => {
    return new Promise((resolve, reject) => {
      // 1. Cari semua ID user yang rolenya 'admin' atau 'petugas'
      const findUsersQuery = "SELECT id_user FROM users WHERE role IN ('admin', 'petugas')";
      
      db.query(findUsersQuery, (err, users) => {
        if (err) return reject(err);
        if (users.length === 0) return resolve([]);

        // 2. Siapkan data untuk insert banyak (bulk insert)
        const values = users.map(u => [
          u.id_user, 
          judul, 
          pesan, 
          jenis, 
          id_laporan, 
          0 // status_baca default 0
        ]);

        const insertQuery = `
          INSERT INTO notifikasi 
          (id_user, judul_notifikasi, pesan, jenis_notifikasi, id_laporan, status_baca) 
          VALUES ?
        `;

        db.query(insertQuery, [values], (err, result) => {
          if (err) return reject(err);
          
          // Kembalikan data notifikasi yang baru dibuat untuk keperluan Socket.io emit
          // Kita map manual agar controller tahu id_user mana saja yang harus dikirimi pesan
          const createdNotifs = users.map((u, index) => ({
            id_notifikasi: result.insertId + index,
            id_user: u.id_user
          }));
          
          resolve(createdNotifs);
        });
      });
    });
  }
};

module.exports = Notification;