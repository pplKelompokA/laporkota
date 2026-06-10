const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/auth");
const { getAllLaporan, getLaporanById, createLaporan, getStats, getLaporanHistory, updateDeskripsi, cancelLaporan, getLaporanku, uploadBuktiFoto } = require("../controllers/laporanController");
const db = require("../database/database");

// URUTAN PENTING: Route spesifik harus SEBELUM route generic!
router.post("/", verifyToken, createLaporan);
router.get("/stats", getStats);
router.get("/history", getLaporanHistory);
router.get("/laporanku", verifyToken, getLaporanku);

// GET /api/laporan/:id/history — timeline riwayat status
router.get("/:id/history", async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT sh.id_history, sh.status, sh.keterangan, sh.changed_at,
              u.nama AS changed_by
       FROM status_history sh
       LEFT JOIN users u ON sh.id_user = u.id_user
       WHERE sh.id_laporan = ?
       ORDER BY sh.changed_at ASC`,
      [req.params.id]
    );
    res.json({ success: true, data: rows });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/laporan/:id/bukti-perbaikan
router.post("/:id/bukti-perbaikan", verifyToken, uploadBuktiFoto);

router.get("/:id", getLaporanById);
router.put("/:id", verifyToken, updateDeskripsi);
router.patch("/:id/cancel", verifyToken, cancelLaporan);
router.get("/", getAllLaporan);

module.exports = router;