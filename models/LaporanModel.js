const db = require("../config/db");

const getAllLaporan = async () => {
  const query = `
    SELECT 
      l.id_laporan,
      l.judul_laporan,
      l.lokasi_alamat,
      l.status_laporan,
      l.tanggal_laporan,
      l.tanggal_laporan AS tanggal,
      k.nama_kategori,
      p.id_penugasan,
      p.tanggal_claim,
      p.status_penugasan,
      u.nama AS nama_petugas,
      p.id_user AS id_petugas
    FROM laporan l
    LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
    LEFT JOIN penugasan p ON l.id_laporan = p.id_laporan
    LEFT JOIN users u ON p.id_user = u.id_user
    ORDER BY l.tanggal_laporan DESC
  `;

  const [rows] = await db.query(query);
  return rows;
};

const checkPenugasanByLaporan = async (idLaporan) => {
  const query = `
    SELECT * FROM penugasan
    WHERE id_laporan = ?
    LIMIT 1
  `;

  const [rows] = await db.query(query, [idLaporan]);
  return rows[0];
};

const insertPenugasan = async (data) => {
  const query = `
    INSERT INTO penugasan 
    (id_penugasan, id_laporan, id_user, tanggal_claim, status_penugasan, catatan_petugas)
    VALUES (?, ?, ?, NOW(), ?, ?)
  `;

  const [result] = await db.query(query, [
    data.id_penugasan,
    data.id_laporan,
    data.id_user,
    data.status_penugasan,
    data.catatan_petugas,
  ]);
  return result;
};

const updateStatusLaporan = async (idLaporan, statusLaporan) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Update status di tabel laporan
    await connection.query(
      `UPDATE laporan SET status_laporan = ?, updated_at = NOW() WHERE id_laporan = ?`,
      [statusLaporan, idLaporan]
    );

    // 2. Update status di tabel penugasan (jika ada)
    await connection.query(
      `UPDATE penugasan SET status_penugasan = ? WHERE id_laporan = ?`,
      [statusLaporan, idLaporan]
    );

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const getDashboardStats = async () => {
  const query = `
    SELECT
      COUNT(*) AS total_tugas,
      SUM(CASE WHEN status_laporan = 'pending' THEN 1 ELSE 0 END) AS belum_diambil,
      SUM(CASE WHEN status_laporan = 'in_progress' THEN 1 ELSE 0 END) AS dikerjakan,
      SUM(CASE WHEN status_laporan = 'selesai' THEN 1 ELSE 0 END) AS selesai
    FROM laporan
  `;

  const [rows] = await db.query(query);
  return rows[0];
};

const ambilTugasTransaction = async (idLaporan, idUser, idPenugasan) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    
    // 1. Check existing penugasan
    const checkQuery = `SELECT * FROM penugasan WHERE id_laporan = ? LIMIT 1`;
    const [checkResult] = await connection.query(checkQuery, [idLaporan]);
    
    if (checkResult.length > 0) {
      throw new Error('Laporan ini sudah diambil petugas lain');
    }

    // 2. Insert penugasan
    const insertQuery = `
      INSERT INTO penugasan 
      (id_penugasan, id_laporan, id_user, tanggal_claim, status_penugasan, catatan_petugas)
      VALUES (?, ?, ?, NOW(), 'in_progress', 'Tugas diambil oleh petugas')
    `;
    await connection.query(insertQuery, [idPenugasan, idLaporan, idUser]);

    // 3. Update status laporan
    const updateQuery = `
      UPDATE laporan
      SET status_laporan = 'in_progress', updated_at = NOW()
      WHERE id_laporan = ?
    `;
    await connection.query(updateQuery, [idLaporan]);

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

const saveFotoBukti = async (idFoto, idLaporan, idUser, filePath, catatan) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();

    // 1. Simpan foto bukti perbaikan ke tabel foto_laporan
    const insertFotoQuery = `
      INSERT INTO foto_laporan (id_foto, id_laporan, id_user, file_path, jenis_foto)
      VALUES (?, ?, ?, ?, 'bukti_perbaikan')
    `;
    await connection.query(insertFotoQuery, [idFoto, idLaporan, idUser, filePath]);

    // 2. Perbarui catatan_petugas di tabel penugasan jika catatan dikirim
    if (catatan) {
      const updateCatatanQuery = `
        UPDATE penugasan 
        SET catatan_petugas = ? 
        WHERE id_laporan = ? AND id_user = ?
      `;
      await connection.query(updateCatatanQuery, [catatan, idLaporan, idUser]);
    }

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

module.exports = {
  getAllLaporan,
  checkPenugasanByLaporan,
  insertPenugasan,
  updateStatusLaporan,
  getDashboardStats,
  ambilTugasTransaction,
  saveFotoBukti,
};