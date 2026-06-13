const express = require("express");
const router = express.Router();
const assignController = require("../controllers/assignController");

// Assign / unassign petugas
router.put("/:id/assign", assignController.assignPetugas);
router.put("/:id/unassign", assignController.unassignPetugas);

// Lihat petugas yang handle laporan
router.get("/:id/petugas", assignController.getPetugasLaporan);

module.exports = router;