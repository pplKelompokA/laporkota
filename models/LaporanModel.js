const db = require("../config/db");

const getAllLaporan = () => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT 
        l.id_laporan,
        l.judul_laporan,
        l.lokasi_alamat,
        l.status_laporan,
        l.tanggal_laporan,
        k.nama_kategori,
        p.id_penugasan,
        p.tanggal_claim,
        p.status_penugasan,
        u.nama AS nama_petugas
      FROM laporan l
      LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
      LEFT JOIN penugasan p ON l.id_laporan = p.id_laporan
      LEFT JOIN users u ON p.id_user = u.id_user
      ORDER BY l.tanggal_laporan DESC
    `;

    db.query(query, (err, results) => {
      if (err) {
        reject(err);
      } else {
        resolve(results.rows);
      }
    });
  });
};

const checkPenugasanByLaporan = (idLaporan) => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT * FROM penugasan
      WHERE id_laporan = $1
      LIMIT 1
    `;

    db.query(query, [idLaporan], (err, results) => {
      if (err) {
        reject(err);
      } else {
        resolve(results.rows[0]);
      }
    });
  });
};

const insertPenugasan = (data) => {
  return new Promise((resolve, reject) => {
    const query = `
      INSERT INTO penugasan 
      (id_penugasan, id_laporan, id_user, tanggal_claim, status_penugasan, catatan_petugas)
      VALUES ($1, $2, $3, NOW(), $4, $5)
    `;

    db.query(
      query,
      [
        data.id_penugasan,
        data.id_laporan,
        data.id_user,
        data.status_penugasan,
        data.catatan_petugas,
      ],
      (err, result) => {
        if (err) {
          reject(err);
        } else {
          resolve(result);
        }
      }
    );
  });
};

const updateStatusLaporan = (idLaporan, statusLaporan) => {
  return new Promise((resolve, reject) => {
    const query = `
      UPDATE laporan
      SET status_laporan = $1, updated_at = NOW()
      WHERE id_laporan = $2
    `;

    db.query(query, [statusLaporan, idLaporan], (err, result) => {
      if (err) {
        reject(err);
      } else {
        resolve(result);
      }
    });
  });
};

const getDashboardStats = () => {
  return new Promise((resolve, reject) => {
    const query = `
      SELECT
        COUNT(*) AS total_tugas,
        SUM(CASE WHEN status_laporan = 'todo' THEN 1 ELSE 0 END) AS belum_diambil,
        SUM(CASE WHEN status_laporan = 'in_progress' THEN 1 ELSE 0 END) AS dikerjakan,
        SUM(CASE WHEN status_laporan = 'selesai' THEN 1 ELSE 0 END) AS selesai
      FROM laporan
    `;

    db.query(query, (err, results) => {
      if (err) {
        reject(err);
      } else {
        resolve(results.rows[0]);
      }
    });
  });
};

const ambilTugasTransaction = async (idLaporan, idUser, idPenugasan) => {
  const client = await db.connect();
  try {
    await client.query('BEGIN');
    
    // 1. Check existing penugasan
    const checkQuery = `SELECT * FROM penugasan WHERE id_laporan = $1 LIMIT 1`;
    const checkResult = await client.query(checkQuery, [idLaporan]);
    
    if (checkResult.rows.length > 0) {
      throw new Error('Laporan ini sudah diambil petugas lain');
    }

    // 2. Insert penugasan
    const insertQuery = `
      INSERT INTO penugasan 
      (id_penugasan, id_laporan, id_user, tanggal_claim, status_penugasan, catatan_petugas)
      VALUES ($1, $2, $3, NOW(), 'in_progress', 'Tugas diambil oleh petugas')
    `;
    await client.query(insertQuery, [idPenugasan, idLaporan, idUser]);

    // 3. Update status laporan
    const updateQuery = `
      UPDATE laporan
      SET status_laporan = 'in_progress', updated_at = NOW()
      WHERE id_laporan = $1
    `;
    await client.query(updateQuery, [idLaporan]);

    await client.query('COMMIT');
    return true;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
};

module.exports = {
  getAllLaporan,
  checkPenugasanByLaporan,
  insertPenugasan,
  updateStatusLaporan,
  getDashboardStats,
  ambilTugasTransaction,
};