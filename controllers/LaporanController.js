const LaporanModel = require("../models/Laporan");

// Get all laporan dengan filter
exports.getAll = (req, res) => {
    const filters = {
        search: req.query.search || "",
        status: req.query.status || "semua",
        kategori: req.query.kategori || "semua",
        limit: parseInt(req.query.limit) || 10,
        offset: parseInt(req.query.offset) || 0
    };

    LaporanModel.getAll(filters, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error mengambil data laporan",
                error: err.message
            });
        }

        // Ambil total count
        LaporanModel.getTotal(filters, (totalErr, totalResults) => {
            if (totalErr) {
                return res.status(500).json({
                    success: false,
                    message: "Error menghitung total",
                    error: totalErr.message
                });
            }

            res.json({
                success: true,
                message: "Data laporan berhasil diambil",
                data: results,
                pagination: {
                    total: totalResults[0].total,
                    limit: filters.limit,
                    offset: filters.offset,
                    page: Math.floor(filters.offset / filters.limit) + 1
                }
            });
        });
    });
};

// Get laporan by ID
exports.getById = (req, res) => {
    const { id } = req.params;

    LaporanModel.getById(id, (err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error mengambil detail laporan",
                error: err.message
            });
        }

        if (results.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Laporan tidak ditemukan"
            });
        }

        res.json({
            success: true,
            message: "Detail laporan berhasil diambil",
            data: results[0]
        });
    });
};

// Get status options
exports.getStatusOptions = (req, res) => {
    LaporanModel.getStatusOptions((err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error mengambil status",
                error: err.message
            });
        }

        res.json({
            success: true,
            data: results.map(r => r.status)
        });
    });
};

// Get kategori options
exports.getKategoriOptions = (req, res) => {
    LaporanModel.getKategoriOptions((err, results) => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Error mengambil kategori",
                error: err.message
            });
        }

        res.json({
            success: true,
            data: results.map(r => r.kategori)
        });
    });
};

module.exports = exports;
