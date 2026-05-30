const express = require("express");
const router = express.Router();
const { getAllPetugas, getTugasPetugas } = require("../controllers/petugasController");

// GET /api/petugas
router.get("/", getAllPetugas);

// GET /api/petugas/:id/tugas
router.get("/:id/tugas", getTugasPetugas);

module.exports = router;
