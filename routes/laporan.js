const express = require("express");
const router = express.Router();
const { getStats, getAllLaporan, getLaporanById, createLaporan } = require("../controllers/laporanController");

// GET /api/laporan/stats - statistik laporan (harus sebelum /:id)
router.get("/stats", getStats);

// GET /api/laporan - ambil semua laporan
router.get("/", getAllLaporan);

// GET /api/laporan/:id - ambil laporan berdasarkan ID
router.get("/:id", getLaporanById);

// POST /api/laporan - buat laporan baru
router.post("/", createLaporan);

module.exports = router;