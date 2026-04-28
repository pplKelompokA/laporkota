const db = require("../config/db");

const findAll = async () => {
  const result = await db.query(`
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
  return result.rows;
};

const findById = async (id) => {
  const result = await db.query(`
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
    WHERE l.id_laporan = $1
    GROUP BY l.id_laporan, k.nama_kategori
  `, [id]);
  return result.rows[0];
};

const create = async ({ id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude }) => {
  const id_laporan = 'RPT-' + Date.now();
  const tanggal_laporan = new Date();
  const status_laporan = 'menunggu';

  const result = await db.query(`
    INSERT INTO laporan 
      (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan)
    VALUES 
      ($1, $2, $3, $4, $5, $6, $7, $8, $9)
    RETURNING *
  `, [id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude || null, longitude || null, status_laporan, tanggal_laporan]);
  return result.rows[0];
};

const findStats = async () => {
  const result = await db.query(`
    SELECT
      COUNT(*) FILTER (WHERE DATE(tanggal_laporan) = CURRENT_DATE) AS hari_ini,
      COUNT(*) FILTER (WHERE status_laporan = 'menunggu')           AS menunggu,
      COUNT(*) FILTER (WHERE status_laporan = 'diproses')           AS diproses,
      COUNT(*) FILTER (WHERE status_laporan = 'selesai')            AS selesai,
      COUNT(*) FILTER (WHERE status_laporan = 'ditolak')            AS ditolak,
      COUNT(*)                                                       AS total
    FROM laporan
  `);
  return result.rows[0];
};

module.exports = { findAll, findById, create, findStats };
