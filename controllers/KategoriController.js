const KategoriModel = require("../models/Kategori");
const { sendResponse, handleError, validateRequired } = require("../utils/helper");
const db = require("../config/db");

// Get all categories (supports optional status query filter, e.g., ?status=aktif)
exports.getAll = async (req, res) => {
    try {
        const { status } = req.query;
        let query = `
            SELECT k.*, COUNT(l.id_laporan) AS jumlah_laporan
            FROM kategori k
            LEFT JOIN laporan l ON k.id_kategori = l.id_kategori
        `;
        const params = [];

        if (status) {
            query += " WHERE k.status = ? OR k.status_kategori = ?";
            const dbStatusNew = status === "aktif" ? "aktif" : "nonaktif";
            const dbStatusLegacy = status === "aktif" ? "aktif" : "tidak_aktif";
            params.push(dbStatusNew, dbStatusLegacy);
        }

        query += " GROUP BY k.id_kategori ORDER BY k.nama_kategori ASC";
        const [rows] = await db.query(query, params);
        sendResponse(res, 200, "Data kategori berhasil diambil", rows);
    } catch (err) {
        return handleError(res, err);
    }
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
exports.create = async (req, res) => {
    const nama_kategori = req.body.nama_kategori || req.body.nama;
    const deskripsi_kategori = req.body.deskripsi_kategori || req.body.deskripsi;
    const icon = req.body.icon || "📋";

    const missing = validateRequired(
        { nama_kategori },
        ["nama_kategori"]
    );

    if (missing) {
        return sendResponse(res, 400, "Nama kategori wajib diisi.", null, { missing });
    }

    try {
        // Unique check
        const [dup] = await db.query("SELECT * FROM kategori WHERE nama_kategori = ?", [nama_kategori.trim()]);
        if (dup.length > 0) {
            return sendResponse(res, 400, "Nama kategori sudah digunakan.");
        }

        const payload = {
            nama_kategori: nama_kategori.trim(),
            deskripsi_kategori: (deskripsi_kategori || "").trim(),
            status_kategori: "aktif",
            icon
        };

        KategoriModel.create(payload, (err, results) => {
            if (err) return handleError(res, err);
            sendResponse(res, 201, "Kategori berhasil dibuat", results);
        });
    } catch (err) {
        return handleError(res, err);
    }
};

// Update category
exports.update = async (req, res) => {
    const { id } = req.params;
    const nama_kategori = req.body.nama_kategori || req.body.nama;
    const deskripsi_kategori = req.body.deskripsi_kategori || req.body.deskripsi;
    const status_kategori = req.body.status_kategori || (req.body.status === "aktif" ? "aktif" : (req.body.status === "nonaktif" ? "tidak_aktif" : "aktif"));
    const icon = req.body.icon || "📋";

    const missing = validateRequired(
        { nama_kategori },
        ["nama_kategori"]
    );

    if (missing) {
        return sendResponse(res, 400, "Nama kategori wajib diisi.", null, { missing });
    }

    try {
        // Unique check excluding this category
        const [dup] = await db.query("SELECT * FROM kategori WHERE nama_kategori = ? AND id_kategori != ?", [nama_kategori.trim(), id]);
        if (dup.length > 0) {
            return sendResponse(res, 400, "Nama kategori sudah digunakan.");
        }

        const payload = {
            nama_kategori: nama_kategori.trim(),
            deskripsi_kategori: (deskripsi_kategori || "").trim(),
            status_kategori,
            status: (status_kategori === "aktif" || req.body.status === "aktif") ? "aktif" : "nonaktif",
            icon
        };

        KategoriModel.update(id, payload, (err, results) => {
            if (err) return handleError(res, err);
            sendResponse(res, 200, "Kategori berhasil diperbarui", results);
        });
    } catch (err) {
        return handleError(res, err);
    }
};

// Update category status (deactivate / activate)
exports.updateStatus = (req, res) => {
    const { id } = req.params;
    const status = req.body.status_kategori || req.body.status; // 'aktif' or 'nonaktif'

    if (!status) {
        return sendResponse(res, 400, "Status wajib diisi");
    }

    const dbStatus = (status === "aktif" || status === "active") ? "aktif" : "nonaktif";

    KategoriModel.updateStatus(id, dbStatus, (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, `Status kategori berhasil diubah menjadi ${dbStatus}`);
    });
};

// Delete category (Soft delete if used in reports, hard delete otherwise)
exports.delete = async (req, res) => {
    const { id } = req.params;

    try {
        // Check if category is used in any reports
        const [laporanRows] = await db.query("SELECT COUNT(*) AS count FROM laporan WHERE id_kategori = ?", [id]);
        const count = laporanRows[0]?.count || 0;

        if (count > 0) {
            // Soft delete by deactivating
            KategoriModel.updateStatus(id, "nonaktif", (err, result) => {
                if (err) return handleError(res, err);
                sendResponse(res, 200, "Kategori masih digunakan oleh laporan. Status diubah menjadi nonaktif.", { isSoftDeleted: true });
            });
        } else {
            // Hard delete
            KategoriModel.delete(id, (err, result) => {
                if (err) return handleError(res, err);
                sendResponse(res, 200, "Kategori berhasil dihapus secara permanen.", { isHardDeleted: true });
            });
        }
    } catch (err) {
        return handleError(res, err);
    }
};

module.exports = exports;
