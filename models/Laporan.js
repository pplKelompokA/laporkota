const db = require("../config/db");

const findAll = async () => {
  // Di mysql2, hasil query dikembalikan dalam bentuk array [rows, fields]
  const [rows] = await db.query(`
    SELECT 
      l.id_laporan,
      l.judul_laporan,
      l.lokasi_alamat,
      l.status_laporan,
      l.tanggal_laporan,
      k.nama_kategori,
      COUNT(d.id_dukungan) AS jumlah_dukungan
    FROM laporan l
    LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
    LEFT JOIN dukungan_laporan d ON l.id_laporan = d.id_laporan
    GROUP BY l.id_laporan, k.nama_kategori
    ORDER BY l.tanggal_laporan DESC
  `);
  return rows;
};

const findById = async (id) => {
  // Ubah $1 menjadi ? untuk MySQL
  const [rows] = await db.query(`
    SELECT 
      l.id_laporan,
      l.judul_laporan,
      l.lokasi_alamat,
      l.status_laporan,
      l.tanggal_laporan,
      k.nama_kategori,
      COUNT(d.id_dukungan) AS jumlah_dukungan
    FROM laporan l
    LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
    LEFT JOIN dukungan_laporan d ON l.id_laporan = d.id_laporan
    WHERE l.id_laporan = ?
    GROUP BY l.id_laporan, k.nama_kategori
  `, [id]);
  return rows[0];
};

const create = async ({ id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude }) => {
  const id_laporan = 'RPT-' + Date.now();
  const tanggal_laporan = new Date();
  const status_laporan = 'menunggu';

  // Ubah $1, $2, dst menjadi ? dan hapus RETURNING *
  await db.query(`
    INSERT INTO laporan 
      (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan)
    VALUES 
      (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `, [id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude || null, longitude || null, status_laporan, tanggal_laporan]);
  
  // Kembalikan objek data yang baru saja dibuat
  return { 
    id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan 
  };
};

const findStats = async () => {
  // Ubah FILTER (WHERE ...) menjadi COUNT(CASE WHEN ... THEN 1 END)
  // Ubah CURRENT_DATE menjadi CURDATE() untuk fungsi MySQL
  const [rows] = await db.query(`
    SELECT
      COUNT(CASE WHEN DATE(tanggal_laporan) = CURDATE() THEN 1 END) AS hari_ini,
      COUNT(CASE WHEN status_laporan = 'menunggu' THEN 1 END) AS menunggu,
      COUNT(CASE WHEN status_laporan = 'diproses' THEN 1 END) AS diproses,
      COUNT(CASE WHEN status_laporan = 'selesai' THEN 1 END) AS selesai,
      COUNT(CASE WHEN status_laporan = 'ditolak' THEN 1 END) AS ditolak,
      COUNT(*) AS total
    FROM laporan
  `);
  return rows[0];
};

module.exports = { findAll, findById, create, findStats };