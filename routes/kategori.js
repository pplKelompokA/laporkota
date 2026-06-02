const express = require("express");
const router = express.Router();
const db = require("../config/db");

// GET semua kategori + jumlah laporan
router.get("/", (req, res) => {
  const sql = `
    SELECT 
      k.id, k.nama, k.deskripsi, k.icon, k.status, k.created_at,
      COUNT(l.id) AS jumlah_laporan
    FROM kategori k
    LEFT JOIN laporan l ON l.kategori = k.nama
    GROUP BY k.id
    ORDER BY k.created_at ASC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST tambah kategori
router.post("/", (req, res) => {
  const { nama, deskripsi, icon } = req.body;
  if (!nama) return res.status(400).json({ error: "Nama wajib diisi" });
  db.query(
    "INSERT INTO kategori (nama, deskripsi, icon) VALUES (?, ?, ?)",
    [nama, deskripsi || "", icon || "📋"],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, message: "Berhasil ditambahkan" });
    }
  );
});

// PUT edit kategori
router.put("/:id", (req, res) => {
  const { nama, deskripsi, icon } = req.body;
  db.query(
    "UPDATE kategori SET nama=?, deskripsi=?, icon=? WHERE id=?",
    [nama, deskripsi, icon, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Berhasil diperbarui" });
    }
  );
});

// PATCH ubah status
router.patch("/:id/status", (req, res) => {
  const { status } = req.body;
  db.query(
    "UPDATE kategori SET status=? WHERE id=?",
    [status, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Status diperbarui" });
    }
  );
});

module.exports = router;