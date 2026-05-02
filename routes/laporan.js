const express = require("express");
const router = express.Router();
const { getAllLaporan, getLaporanById, createLaporan, getStats } = require("../controllers/laporanController");

router.get("/stats", getStats);
router.get("/", getAllLaporan);
router.get("/:id", getLaporanById);
router.post("/", createLaporan);

module.exports = router;