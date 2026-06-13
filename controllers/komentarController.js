const crypto = require("crypto");
const db = require("../config/db");

const getUserId = (req) => req.user?.id_user || req.user?.id;

exports.createKomentar = async (req, res) => {
  const { id_laporan, isi_komentar, parent_id = null } = req.body;
  const id_user = getUserId(req);
  const isi = typeof isi_komentar === "string" ? isi_komentar.trim() : "";

  if (!id_laporan || !isi) {
    return res.status(400).json({ success: false, message: "Laporan dan isi komentar wajib diisi." });
  }
  if (isi.length > 255) {
    return res.status(400).json({ success: false, message: "Komentar maksimal 255 karakter." });
  }

  try {
    if (parent_id) {
      const [parents] = await db.execute(
        "SELECT id_komentar FROM komentar WHERE id_komentar = ? AND id_laporan = ?",
        [parent_id, id_laporan]
      );
      if (!parents.length) {
        return res.status(400).json({ success: false, message: "Komentar yang dibalas tidak ditemukan." });
      }
    }

    const id_komentar = crypto.randomUUID();
    await db.execute(
      `INSERT INTO komentar (id_komentar, id_laporan, id_user, parent_id, isi_komentar)
       VALUES (?, ?, ?, ?, ?)`,
      [id_komentar, id_laporan, id_user, parent_id, isi]
    );

    const [rows] = await db.execute(
      `SELECT k.*, u.nama
       FROM komentar k
       LEFT JOIN users u ON u.id_user = k.id_user
       WHERE k.id_komentar = ?`,
      [id_komentar]
    );
    res.status(201).json({ success: true, message: "Komentar berhasil dikirim.", data: rows[0] });
  } catch (err) {
    console.error("ERROR INSERT KOMENTAR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.getKomentarByLaporan = async (req, res) => {
  const id_user = getUserId(req) || null;

  try {
    const [rows] = await db.execute(
      `SELECT k.*, COALESCE(u.nama, 'Pengguna') AS nama,
              EXISTS(
                SELECT 1 FROM laporan_komentar lk
                WHERE lk.id_komentar = k.id_komentar AND lk.id_user = ?
              ) AS reported_by_me
       FROM komentar k
       LEFT JOIN users u ON u.id_user = k.id_user
       WHERE k.id_laporan = ?
       ORDER BY k.created_at ASC`,
      [id_user, req.params.id_laporan]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error("ERROR GET KOMENTAR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.reportKomentar = async (req, res) => {
  const id_user = getUserId(req);
  const { alasan = "SARA", detail = null } = req.body;

  try {
    const [comments] = await db.execute(
      "SELECT id_komentar FROM komentar WHERE id_komentar = ?",
      [req.params.id_komentar]
    );
    if (!comments.length) {
      return res.status(404).json({ success: false, message: "Komentar tidak ditemukan." });
    }

    await db.execute(
      `INSERT INTO laporan_komentar
       (id_laporan_komentar, id_komentar, id_user, alasan, detail)
       VALUES (?, ?, ?, ?, ?)`,
      [crypto.randomUUID(), req.params.id_komentar, id_user, alasan, detail]
    );
    res.status(201).json({ success: true, message: "Komentar berhasil dilaporkan untuk ditinjau." });
  } catch (err) {
    if (err.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ success: false, message: "Anda sudah melaporkan komentar ini." });
    }
    console.error("ERROR REPORT KOMENTAR:", err);
    res.status(500).json({ success: false, message: err.message });
  }
};
