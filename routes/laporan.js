const express = require("express");
const router = express.Router();
const LaporanController = require("../controllers/LaporanController");

// GET all laporan with filters
router.get("/", LaporanController.getAll);

// GET laporan by ID
router.get("/:id", LaporanController.getById);

// POST create laporan
router.post("/", LaporanController.create);

// PATCH update status
router.patch("/:id/status", LaporanController.updateStatus);

// PUT update laporan
router.put("/:id", LaporanController.update);

module.exports = router;