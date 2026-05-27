const express = require("express");
const router = express.Router();
const { getStats, getAllLaporan, getLaporanById, createLaporan, ambilTugas, updateStatusLaporan, uploadBuktiFoto, getRiwayatPetugas } = require("../controllers/laporanController");
const upload = require("../middleware/upload");

// GET /api/laporan/stats - statistik laporan (harus sebelum /:id)
router.get("/stats", getStats);

// GET /api/laporan - ambil semua laporan
router.get("/", getAllLaporan);

// GET /api/laporan/petugas/:id/riwayat - ambil riwayat tugas selesai milik petugas
router.get("/petugas/:id/riwayat", getRiwayatPetugas);

// POST /:id/ambil - petugas ambil tugas
router.post("/:id/ambil", ambilTugas);

// PUT /:id/status - petugas update status laporan ke selesai
router.put("/:id/status", updateStatusLaporan);

// POST /:id/bukti-perbaikan - petugas upload foto bukti perbaikan
router.post("/:id/bukti-perbaikan", upload.single("foto_bukti"), uploadBuktiFoto);

// GET /api/laporan/:id - ambil laporan berdasarkan ID
router.get("/:id", getLaporanById);

// POST /api/laporan - buat laporan baru
router.post("/", createLaporan);

module.exports = router;