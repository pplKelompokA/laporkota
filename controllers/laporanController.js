const db = require("../config/db");

// GET semua laporan dengan join ke tabel kategori dan hitung dukungan
const getAllLaporan = async (req, res) => {
  try {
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

    res.json(result.rows);
  } catch (error) {
    console.error("Error getAllLaporan:", error.message);
    res.status(500).json({ message: "Gagal mengambil data laporan" });
  }
};

// GET laporan berdasarkan ID
const getLaporanById = async (req, res) => {
  const { id } = req.params;
  try {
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

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Laporan tidak ditemukan" });
    }

    res.json(result.rows[0]);
  } catch (error) {
    console.error("Error getLaporanById:", error.message);
    res.status(500).json({ message: "Gagal mengambil detail laporan" });
  }
};

module.exports = { getAllLaporan, getLaporanById };
