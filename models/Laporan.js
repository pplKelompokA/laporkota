const db = require("../config/db");

const findAll = async () => {
  const [rows] = await db.query(`
    SELECT 
      l.id_laporan,
      l.judul_laporan,
      l.lokasi_alamat,
      l.latitude,
      l.longitude,
      l.status_laporan,
      l.tanggal_laporan,
      k.nama_kategori,
      f.file_path AS foto,
      COUNT(DISTINCT d.id_dukungan) AS jumlah_dukungan,
      u.nama AS nama_petugas,
      p.id_user AS id_petugas,
      p.catatan_petugas AS catatan,
      (SELECT fb.file_path FROM foto_laporan fb 
       WHERE fb.id_laporan = l.id_laporan AND fb.jenis_foto = 'bukti_perbaikan' 
       LIMIT 1) AS foto_bukti
    FROM laporan l
    LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
    LEFT JOIN foto_laporan f ON l.id_laporan = f.id_laporan AND f.jenis_foto = 'bukti_awal'
    LEFT JOIN dukungan_laporan d ON l.id_laporan = d.id_laporan
    LEFT JOIN penugasan p ON l.id_laporan = p.id_laporan
    LEFT JOIN users u ON p.id_user = u.id_user
    GROUP BY l.id_laporan, l.judul_laporan, l.lokasi_alamat, l.latitude, l.longitude, l.status_laporan, l.tanggal_laporan, k.nama_kategori, f.file_path, u.nama, p.id_user, p.catatan_petugas
    ORDER BY l.tanggal_laporan DESC
  `);
  return rows;
};

const findById = async (id) => {
  const [rows] = await db.query(`
    SELECT 
      l.id_laporan,
      l.judul_laporan,
      l.lokasi_alamat,
      l.latitude,
      l.longitude,
      l.status_laporan,
      l.tanggal_laporan,
      k.nama_kategori,
      f.file_path AS foto,
      COUNT(d.id_dukungan) AS jumlah_dukungan
    FROM laporan l
    LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
    LEFT JOIN foto_laporan f ON l.id_laporan = f.id_laporan AND f.jenis_foto = 'bukti_awal'
    LEFT JOIN dukungan_laporan d ON l.id_laporan = d.id_laporan
    WHERE l.id_laporan = ?
    GROUP BY l.id_laporan, l.judul_laporan, l.lokasi_alamat, l.latitude, l.longitude, l.status_laporan, l.tanggal_laporan, k.nama_kategori, f.file_path
  `, [id]);
  return rows[0];
};

const create = async ({ id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude }) => {
  const id_laporan = 'RPT-' + Date.now();
  const tanggal_laporan = new Date();
  const status_laporan = 'menunggu';

  await db.query(`
    INSERT INTO laporan 
      (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan)
    VALUES 
      (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude || null, longitude || null, status_laporan, tanggal_laporan]);

  const [rows] = await db.query(`SELECT * FROM laporan WHERE id_laporan = ?`, [id_laporan]);
  return rows[0];
};

const findStats = async () => {
  const [rows] = await db.query(`
    SELECT
      SUM(CASE WHEN DATE(tanggal_laporan) = CURDATE() THEN 1 ELSE 0 END) AS hari_ini,
      SUM(CASE WHEN status_laporan = 'menunggu' OR status_laporan = 'pending' THEN 1 ELSE 0 END) AS menunggu,
      SUM(CASE WHEN status_laporan = 'diproses' OR status_laporan = 'in_progress' THEN 1 ELSE 0 END) AS diproses,
      SUM(CASE WHEN status_laporan = 'selesai'   THEN 1 ELSE 0 END)      AS selesai,
      SUM(CASE WHEN status_laporan = 'ditolak'   THEN 1 ELSE 0 END)      AS ditolak,
      COUNT(*)                                                           AS total
    FROM laporan
  `);
  return rows[0];
};

const findHistoryByPetugas = async (idPetugas) => {
  const [rows] = await db.query(`
    SELECT 
      l.id_laporan,
      l.judul_laporan,
      l.lokasi_alamat,
      l.latitude,
      l.longitude,
      l.status_laporan,
      l.tanggal_laporan,
      k.nama_kategori,
      f.file_path AS foto,
      COUNT(DISTINCT d.id_dukungan) AS jumlah_dukungan,
      u.nama AS nama_petugas,
      p.id_user AS id_petugas,
      p.catatan_petugas AS catatan,
      (SELECT fb.file_path FROM foto_laporan fb 
       WHERE fb.id_laporan = l.id_laporan AND fb.jenis_foto = 'bukti_perbaikan' 
       LIMIT 1) AS foto_bukti
    FROM laporan l
    LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
    LEFT JOIN foto_laporan f ON l.id_laporan = f.id_laporan AND f.jenis_foto = 'bukti_awal'
    LEFT JOIN dukungan_laporan d ON l.id_laporan = d.id_laporan
    INNER JOIN penugasan p ON l.id_laporan = p.id_laporan
    LEFT JOIN users u ON p.id_user = u.id_user
    WHERE p.id_user = ? AND l.status_laporan = 'selesai'
    GROUP BY l.id_laporan, l.judul_laporan, l.lokasi_alamat, l.latitude, l.longitude, l.status_laporan, l.tanggal_laporan, k.nama_kategori, f.file_path, u.nama, p.id_user, p.catatan_petugas
    ORDER BY l.tanggal_laporan DESC
  `, [idPetugas]);
  return rows;
};

module.exports = { findAll, findById, create, findStats, findHistoryByPetugas };