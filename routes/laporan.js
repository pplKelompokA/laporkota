const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/auth");
const { getAllLaporan, getLaporanById, createLaporan, getStats, getLaporanHistory, updateDeskripsi, cancelLaporan, getLaporanku } = require("../controllers/laporanController");

// URUTAN PENTING: Route spesifik harus SEBELUM route generic!
router.post("/", verifyToken, createLaporan);  // POST /api/laporan
router.get("/stats", getStats);    // GET /api/laporan/stats
router.get("/history", getLaporanHistory);  // GET /api/laporan/history (HARUS SEBELUM /:id)
router.get("/laporanku", verifyToken, getLaporanku); // GET /api/laporan/laporanku (specific)
router.get("/:id", getLaporanById);  // GET /api/laporan/:id (paling generic)
router.put("/:id", verifyToken, updateDeskripsi); // PUT /api/laporan/:id
router.patch("/:id", verifyToken, updateDeskripsi); // PATCH /api/laporan/:id
router.put("/:id/deskripsi", updateDeskripsi); // PUT /api/laporan/:id/deskripsi (legacy/backward compatibility)
router.patch("/:id/cancel", verifyToken, cancelLaporan); // PATCH /api/laporan/:id/cancel
router.get("/", getAllLaporan);    // GET /api/laporan

module.exports = router;