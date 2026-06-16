const db = require("../config/db");

const getUserId = (req) => req.user?.id_user || req.user?.id;

const toggleRelation = async (table, req, res, activeMessage, inactiveMessage) => {
  const id_user = getUserId(req);
  const id_laporan = req.params.id;

  try {
    const [reports] = await db.execute(
      "SELECT id_laporan FROM laporan WHERE id_laporan = ?",
      [id_laporan]
    );
    if (!reports.length) {
      return res.status(404).json({ success: false, message: "Laporan tidak ditemukan." });
    }

    const [existing] = await db.execute(
      `SELECT 1 FROM ${table} WHERE id_laporan = ? AND id_user = ?`,
      [id_laporan, id_user]
    );

    let active;
    if (existing.length) {
      await db.execute(`DELETE FROM ${table} WHERE id_laporan = ? AND id_user = ?`, [id_laporan, id_user]);
      active = false;
    } else {
      const id_pk = table === "dukungan_laporan" ? "VOTE-" + Date.now() : "BKM-" + Date.now();
      const pk_col = table === "dukungan_laporan" ? "id_dukungan" : "id_bookmark";
      try {
        await db.execute(
          `INSERT INTO ${table} (${pk_col}, id_laporan, id_user) VALUES (?, ?, ?)`,
          [id_pk, id_laporan, id_user]
        );
      } catch (err) {
        // Fallback jika tabel menggunakan komposit PK dan tidak memiliki id_dukungan/id_bookmark
        if (err.code === 'ER_BAD_FIELD_ERROR') {
          await db.execute(
            `INSERT INTO ${table} (id_laporan, id_user) VALUES (?, ?)`,
            [id_laporan, id_user]
          );
        } else {
          throw err;
        }
      }
      active = true;
    }

    const [counts] = await db.execute(
      `SELECT COUNT(*) AS total FROM ${table} WHERE id_laporan = ?`,
      [id_laporan]
    );
    res.json({
      success: true,
      message: active ? activeMessage : inactiveMessage,
      data: { active, total: Number(counts[0].total) },
    });
  } catch (err) {
    console.error(`ERROR TOGGLE ${table}:`, err);
    res.status(500).json({ success: false, message: err.message });
  }
};

exports.toggleVote = (req, res) => toggleRelation(
  "dukungan_laporan",
  req,
  res,
  "Dukungan berhasil diberikan.",
  "Dukungan dibatalkan."
);

exports.toggleBookmark = (req, res) => toggleRelation(
  "bookmark_laporan",
  req,
  res,
  "Laporan berhasil disimpan.",
  "Laporan dihapus dari bookmark."
);

exports.getBookmarks = async (req, res) => {
  try {
    const [rows] = await db.execute(
      `SELECT l.*, l.tanggal_laporan AS tanggal, k.nama_kategori AS kategori,
              u.nama AS nama_pelapor, f.file_path AS foto,
              (SELECT COUNT(*) FROM dukungan_laporan d WHERE d.id_laporan = l.id_laporan) AS jumlah_dukungan,
              EXISTS(
                SELECT 1 FROM dukungan_laporan d
                WHERE d.id_laporan = l.id_laporan AND d.id_user = ?
              ) AS didukung_oleh_saya,
              1 AS disimpan_oleh_saya
       FROM bookmark_laporan b
       JOIN laporan l ON l.id_laporan = b.id_laporan
       LEFT JOIN kategori k ON k.id_kategori = l.id_kategori
       LEFT JOIN users u ON u.id_user = l.id_user
       LEFT JOIN foto_laporan f ON f.id_laporan = l.id_laporan AND f.jenis_foto = 'laporan'
       WHERE b.id_user = ?
       ORDER BY b.created_at DESC`,
      [getUserId(req), getUserId(req)]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
