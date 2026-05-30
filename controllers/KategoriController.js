const KategoriModel = require("../models/Kategori");
const { sendResponse, handleError, validateRequired } = require("../utils/helper");

// Get all categories
exports.getAll = (req, res) => {
    KategoriModel.getAll((err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, "Data kategori berhasil diambil", results);
    });
};

// Get category by ID
exports.getById = (req, res) => {
    const { id } = req.params;

    KategoriModel.getById(id, (err, results) => {
        if (err) return handleError(res, err);
        if (results.length === 0) return sendResponse(res, 404, "Kategori tidak ditemukan");

        sendResponse(res, 200, "Data kategori berhasil diambil", results[0]);
    });
};

// Create category
exports.create = (req, res) => {
    const { nama_kategori, deskripsi_kategori } = req.body;

    const missing = validateRequired(
        { nama_kategori },
        ["nama_kategori"]
    );

    if (missing) {
        return sendResponse(res, 400, "Field yang diperlukan tidak lengkap", null, { missing });
    }

    KategoriModel.create(req.body, (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 201, "Kategori berhasil dibuat");
    });
};

// Update category
exports.update = (req, res) => {
    const { id } = req.params;
    const { nama_kategori, deskripsi_kategori, status_kategori } = req.body;

    const missing = validateRequired(
        { nama_kategori },
        ["nama_kategori"]
    );

    if (missing) {
        return sendResponse(res, 400, "Field yang diperlukan tidak lengkap", null, { missing });
    }

    KategoriModel.update(id, req.body, (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, "Kategori berhasil diperbarui");
    });
};

// Delete category
exports.delete = (req, res) => {
    const { id } = req.params;

    KategoriModel.delete(id, (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, "Kategori berhasil dihapus");
    });
};

module.exports = exports;
