const db = require("../config/db");
const { v4: uuidv4 } = require("uuid");

// ======================
// CREATE KOMENTAR
// ======================
exports.createKomentar = async (req, res) => {
  const { id_laporan, isi_komentar, nama } = req.body;

  const id_user = null; // tanpa login
  const nama_user = nama || "Anonim";

  const id_komentar = uuidv4();

  try {
    await db.execute(
      `INSERT INTO komentar 
      (id_komentar, id_laporan, id_user, isi_komentar) 
      VALUES (?, ?, ?, ?)`,
      [id_komentar, id_laporan, id_user, isi_komentar]
    );

    res.json({
      message: "Komentar berhasil",
      nama: nama_user,
      isi_komentar,
    });
  } catch (err) {
    console.error("ERROR INSERT:", err);
    res.status(500).json({ error: err.message });
  }
};

// ======================
// GET KOMENTAR
// ======================
exports.getKomentarByLaporan = async (req, res) => {
  const { id_laporan } = req.params;

  try {
    const [rows] = await db.execute(
      `SELECT * FROM komentar 
       WHERE id_laporan = ? 
       ORDER BY id_komentar DESC`,
      [id_laporan]
    );

    res.json(rows); // WAJIB array
  } catch (err) {
    console.error("ERROR GET:", err);
    res.status(500).json({ error: err.message });
  }
};