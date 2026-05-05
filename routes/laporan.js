const express = require("express");
const router = express.Router();
const laporanController = require("../controllers/laporanController");

router.get("/", laporanController.getAllLaporan);
router.post("/:id/ambil", laporanController.ambilTugas);
router.put("/:id/status", laporanController.updateStatusLaporan);

module.exports = router;