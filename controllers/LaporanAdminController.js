const LaporanAdminModel = require("../models/LaporanAdmin");

// Get all laporan admin dengan sorting by votes
exports.getAll = (req, res) => {
    LaporanAdminModel.getAll((err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error mengambil data laporan admin",
                error: err.message
            });
        }

        res.json({
            success: true,
            message: "Data laporan admin berhasil diambil",
            data: results || []
        });
    });
};

// Get laporan admin by ID
exports.getById = (req, res) => {
    const { id } = req.params;

    LaporanAdminModel.getById(id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error mengambil detail laporan admin",
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Laporan admin tidak ditemukan"
            });
        }

        res.json({
            success: true,
            message: "Detail laporan admin berhasil diambil",
            data: results[0]
        });
    });
};

// Get activities for dashboard
exports.getActivities = (req, res) => {
    const limit = parseInt(req.query.limit) || 5;

    LaporanAdminModel.getActivities(limit, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error mengambil aktivitas",
                error: err.message
            });
        }

        res.json({
            success: true,
            message: "Aktivitas berhasil diambil",
            data: results || []
        });
    });
};

module.exports = exports;
