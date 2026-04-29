const db = require("../config/db");

// GET /api/petugas - Ambil semua petugas
const getAllPetugas = async (req, res) => {
  try {
    const result = await db.query(
      `SELECT u.id_user, u.nama, u.email, u.no_hp, u.alamat, u.status_akun
       FROM users u
       JOIN roles r ON u.id_role = r.id_role
       WHERE r.nama_role = 'petugas'
       ORDER BY u.nama ASC`
    );
    return res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("Get petugas error:", err);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan server." });
  }
};

// GET /api/petugas/:id/tugas - Ambil tugas yang sedang dikerjakan petugas
const getTugasPetugas = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await db.query(
      `SELECT l.id_laporan, l.judul_laporan, l.lokasi_alamat, l.status_laporan,
              p.tanggal_claim, p.status_penugasan
       FROM penugasan p
       JOIN laporan l ON p.id_laporan = l.id_laporan
       WHERE p.id_user = $1
       ORDER BY p.tanggal_claim DESC`,
      [id]
    );
    return res.json({ success: true, data: result.rows });
  } catch (err) {
    console.error("Get tugas petugas error:", err);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan server." });
  }
};

module.exports = { getAllPetugas, getTugasPetugas };
