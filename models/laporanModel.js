// Assign petugas ke laporan
const assignPetugas = (idLaporan, idPetugas, callback) => {
    db.query(
        "UPDATE laporan SET id_petugas = ?, status = 'Diproses' WHERE id = ?",
        [idPetugas, idLaporan],
        callback
    );
};

// Unassign petugas dari laporan
const unassignPetugas = (idLaporan, callback) => {
    db.query(
        "UPDATE laporan SET id_petugas = NULL WHERE id = ?",
        [idLaporan],
        callback
    );
<<<<<<< Updated upstream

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
=======
>>>>>>> Stashed changes
};