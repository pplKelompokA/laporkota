const express = require("express");
const router = express.Router();
const LaporanController = require("../controllers/LaporanController");

// GET all laporan with filters
router.get("/", LaporanController.getAll);

// GET status options
router.get("/options/status", LaporanController.getStatusOptions);

// GET kategori options
router.get("/options/kategori", LaporanController.getKategoriOptions);

// GET laporan by ID
router.get("/:id", LaporanController.getById);

module.exports = router;
