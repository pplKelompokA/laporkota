const express = require("express");
const router = express.Router();
const { getStats, getAllLaporan, getLaporanById, createLaporan, ambilTugas, updateStatusLaporan } = require("../controllers/laporanController");

// GET /api/laporan/stats - statistik laporan (harus sebelum /:id)
router.get("/stats", getStats);

// GET /api/laporan - ambil semua laporan
router.get("/", getAllLaporan);

// POST /:id/ambil - petugas ambil tugas
router.post("/:id/ambil", ambilTugas);

// PUT /:id/status - petugas update status laporan ke selesai
router.put("/:id/status", updateStatusLaporan);

// GET /api/laporan/:id - ambil laporan berdasarkan ID
router.get("/:id", getLaporanById);

// POST /api/laporan - buat laporan baru
router.post("/", createLaporan);

module.exports = router;