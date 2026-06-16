const express = require("express");
const router = express.Router();
const { optionalAuth, verifyToken } = require("../middleware/auth");
const interaksiController = require("../controllers/interaksiController");
const {
    getAllLaporan,
    getLaporanById,
    createLaporan,
    getStats,
    getLaporanHistory,
    updateDeskripsi,
    cancelLaporan,
    getLaporanku,
    uploadBuktiFoto,
    ambilTugas,
    updateStatus,
    getPetugasRiwayat
} = require("../controllers/LaporanController");
const db = require("../config/db");

// URUTAN PENTING: Route spesifik harus SEBELUM route generic!
router.post("/", verifyToken, createLaporan);
router.get("/stats", getStats);
router.get("/history", getLaporanHistory);
router.get("/laporanku", verifyToken, getLaporanku);
router.get("/bookmarks", verifyToken, interaksiController.getBookmarks);
router.get("/petugas/:id_user/riwayat", verifyToken, getPetugasRiwayat);

// Dropdown options endpoints
router.get("/options/kategori", async (req, res) => {
  try {
    const [rows] = await db.query("SELECT DISTINCT nama_kategori FROM kategori WHERE status_kategori = 'aktif'");
    const categories = rows.map(r => r.nama_kategori);
    res.json({ success: true, data: categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

router.get("/options/status", (req, res) => {
  res.json({ success: true, data: ["menunggu", "valid", "invalid", "diproses", "selesai"] });
});

const assignController = require("../controllers/assignController");

// POST /api/laporan/:id/bukti-perbaikan
router.post("/:id/bukti-perbaikan", verifyToken, uploadBuktiFoto);

// POST /api/laporan/:id/ambil
router.post("/:id/ambil", verifyToken, ambilTugas);

// PUT /api/laporan/:id/status
router.put("/:id/status", verifyToken, updateStatus);
router.patch("/:id/status", verifyToken, updateStatus);
router.post("/:id/vote", verifyToken, interaksiController.toggleVote);
router.post("/:id/bookmark", verifyToken, interaksiController.toggleBookmark);

// PUT /api/laporan/:id/assign
router.put("/:id/assign", verifyToken, assignController.assignPetugas);

// PUT /api/laporan/:id/unassign
router.put("/:id/unassign", verifyToken, assignController.unassignPetugas);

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

router.get("/:id", getLaporanById);
router.put("/:id", verifyToken, updateDeskripsi);
router.put("/:id/deskripsi", verifyToken, updateDeskripsi); // Support both paths
router.patch("/:id/cancel", verifyToken, cancelLaporan);
router.get("/", optionalAuth, getAllLaporan);

module.exports = router;
