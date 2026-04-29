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

// GET /api/statistik
router.get('/statistik', async (req, res) => {
  try {
    const byStatus = await Laporan.aggregate([
      { $group: { _id: '$status', total: { $sum: 1 } } }
    ]);

    const byKategori = await Laporan.aggregate([
      { $group: { _id: '$kategori', total: { $sum: 1 } } }
    ]);

    const byBulan = await Laporan.aggregate([
      {
        $group: {
          _id: { $month: '$createdAt' },
          total: { $sum: 1 }
        }
      },
      { $sort: { '_id': 1 } }
    ]);

    res.json({ byStatus, byKategori, byBulan });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});