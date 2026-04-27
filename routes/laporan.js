const express = require("express");
const router = express.Router();
const { getAllLaporan, getLaporanById } = require("../controllers/laporanController");

// GET /api/laporan - ambil semua laporan
router.get("/", getAllLaporan);

// GET /api/laporan/:id - ambil laporan berdasarkan ID
router.get("/:id", getLaporanById);

module.exports = router;