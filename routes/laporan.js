const express = require("express");
const router = express.Router();
const { getAllLaporan, getLaporanById, createLaporan, getStats, getLaporanHistory } = require("../controllers/laporanController");

// URUTAN PENTING: Route spesifik harus SEBELUM route generic!
router.post("/", createLaporan);  // POST /api/laporan
router.get("/stats", getStats);    // GET /api/laporan/stats
router.get("/history", getLaporanHistory);  // GET /api/laporan/history (HARUS SEBELUM /:id)
router.get("/:id", getLaporanById);  // GET /api/laporan/:id (paling generic)
router.get("/", getAllLaporan);    // GET /api/laporan

module.exports = router;