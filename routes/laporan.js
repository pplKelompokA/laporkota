const express = require("express");
const router = express.Router();
const { verifyToken } = require("../middleware/auth");
const { getAllLaporan, getLaporanById, createLaporan, getStats, getLaporanHistory, updateDeskripsi } = require("../controllers/laporanController");

// URUTAN PENTING: Route spesifik harus SEBELUM route generic!
router.post("/", verifyToken, createLaporan);  // POST /api/laporan
router.get("/stats", getStats);    // GET /api/laporan/stats
router.get("/history", getLaporanHistory);  // GET /api/laporan/history (HARUS SEBELUM /:id)
router.get("/:id", getLaporanById);  // GET /api/laporan/:id (paling generic)
router.put("/:id/deskripsi", updateDeskripsi); // PUT /api/laporan/:id/deskripsi
router.get("/", getAllLaporan);    // GET /api/laporan

module.exports = router;