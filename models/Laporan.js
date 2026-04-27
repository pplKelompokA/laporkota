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

module.exports = { findAll, findById };
