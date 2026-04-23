const LaporanModel = require("../models/Laporan");
const { sendResponse, handleError, validateRequired, generateId } = require("../utils/helper");

// Get all laporan with filters
exports.getAll = (req, res) => {
    const filters = {
        status: req.query.status,
        kategori: req.query.kategori,
        search: req.query.search,
        limit: parseInt(req.query.limit) || 10,
        offset: parseInt(req.query.offset) || 0
    };

    LaporanModel.getAll(filters, (err, results) => {
        if (err) return handleError(res, err);

        // Get total count
        LaporanModel.getTotal((totalErr, totalResults) => {
            if (totalErr) return handleError(res, totalErr);

            sendResponse(res, 200, "Data laporan berhasil diambil", {
                data: results,
                pagination: {
                    total: totalResults[0].total,
                    limit: filters.limit,
                    offset: filters.offset
                }
            });
        });
    });
};

// Get laporan by ID
exports.getById = (req, res) => {
    const { id } = req.params;

    LaporanModel.getById(id, (err, results) => {
        if (err) return handleError(res, err);
        if (results.length === 0) return sendResponse(res, 404, "Laporan tidak ditemukan");

        sendResponse(res, 200, "Detail laporan berhasil diambil", results[0]);
    });
};

// Create laporan
exports.create = (req, res) => {
    const { id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude } = req.body;

    // Validate required fields
    const missing = validateRequired(
        { id_user, id_kategori, judul_laporan, lokasi_alamat },
        ["id_user", "id_kategori", "judul_laporan", "lokasi_alamat"]
    );

    if (missing) {
        return sendResponse(res, 400, "Field yang diperlukan tidak lengkap", null, { missing });
    }

    LaporanModel.create(req.body, (err, results) => {
        if (err) return handleError(res, err);

        sendResponse(res, 201, "Laporan berhasil dibuat", {
            id_laporan: generateId("LPR"),
            ...req.body,
            status_laporan: "menunggu"
        });
    });
};

// Update status laporan
exports.updateStatus = (req, res) => {
    const { id } = req.params;
    const { status } = req.body;

    if (!status) {
        return sendResponse(res, 400, "Status harus disediakan");
    }

    if (!["menunggu", "diproses", "selesai"].includes(status)) {
        return sendResponse(res, 400, "Status tidak valid");
    }

    LaporanModel.updateStatus(id, status, (err, results) => {
        if (err) return handleError(res, err);

        sendResponse(res, 200, "Status laporan berhasil diperbarui", {
            id_laporan: id,
            status_laporan: status
        });
    });
};

// Update laporan
exports.update = (req, res) => {
    const { id } = req.params;
    const { judul_laporan, lokasi_alamat, id_kategori } = req.body;

    const missing = validateRequired(
        { judul_laporan, lokasi_alamat, id_kategori },
        ["judul_laporan", "lokasi_alamat", "id_kategori"]
    );

    if (missing) {
        return sendResponse(res, 400, "Field yang diperlukan tidak lengkap", null, { missing });
    }

    LaporanModel.update(id, req.body, (err, results) => {
        if (err) return handleError(res, err);

        sendResponse(res, 200, "Laporan berhasil diperbarui");
    });
};

module.exports = exports;
