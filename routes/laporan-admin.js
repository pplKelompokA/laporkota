const express = require("express");
const router = express.Router();
const LaporanAdminController = require("../controllers/LaporanAdminController");

// GET all laporan admin (untuk dashboard)
router.get("/", LaporanAdminController.getAll);

// GET activities (untuk recent activities)
router.get("/activities", LaporanAdminController.getActivities);

// GET laporan admin by ID
router.get("/:id", LaporanAdminController.getById);

module.exports = router;
