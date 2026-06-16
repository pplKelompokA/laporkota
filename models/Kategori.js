const db = require("../database/database");
const { generateId } = require("../utils/helper");

const KategoriModel = {
    getAll: async (callback) => {
        try {
            const [rows] = await db.query(`
                SELECT k.*, COUNT(l.id_laporan) AS jumlah_laporan
                FROM kategori k
                LEFT JOIN laporan l ON k.id_kategori = l.id_kategori
                GROUP BY k.id_kategori
                ORDER BY k.nama_kategori ASC
            `);
            callback(null, rows);
        } catch (err) {
            callback(err, null);
        }
    },

    getById: async (id, callback) => {
        try {
            const [rows] = await db.query("SELECT * FROM kategori WHERE id_kategori = ?", [id]);
            callback(null, rows);
        } catch (err) {
            callback(err, null);
        }
    },

    create: async (data, callback) => {
        try {
            const id = generateId("KAT");
            const [result] = await db.query(
                "INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori, deskripsi, status, icon) VALUES (?, ?, ?, ?, ?, ?, ?)",
                [id, data.nama_kategori, data.deskripsi_kategori, "aktif", data.deskripsi_kategori, "aktif", data.icon || "📋"]
            );
            callback(null, { insertId: id });
        } catch (err) {
            callback(err, null);
        }
    },

    update: async (id, data, callback) => {
        try {
            const legacyStatus = (data.status_kategori === "aktif" || data.status === "aktif") ? "aktif" : "tidak_aktif";
            const newStatus = (data.status_kategori === "aktif" || data.status === "aktif") ? "aktif" : "nonaktif";
            const [result] = await db.query(
                "UPDATE kategori SET nama_kategori = ?, deskripsi_kategori = ?, status_kategori = ?, deskripsi = ?, status = ?, icon = ? WHERE id_kategori = ?",
                [data.nama_kategori, data.deskripsi_kategori, legacyStatus, data.deskripsi_kategori, newStatus, data.icon || "📋", id]
            );
            callback(null, result);
        } catch (err) {
            callback(err, null);
        }
    },

    updateStatus: async (id, status, callback) => {
        try {
            const dbStatusLegacy = status === "aktif" ? "aktif" : "tidak_aktif";
            const dbStatusNew = status === "aktif" ? "aktif" : "nonaktif";
            const [result] = await db.query(
                "UPDATE kategori SET status_kategori = ?, status = ? WHERE id_kategori = ?",
                [dbStatusLegacy, dbStatusNew, id]
            );
            callback(null, result);
        } catch (err) {
            callback(err, null);
        }
    },

    delete: async (id, callback) => {
        try {
            const [result] = await db.query(
                "DELETE FROM kategori WHERE id_kategori = ?",
                [id]
            );
            callback(null, result);
        } catch (err) {
            callback(err, null);
        }
    }
};

module.exports = KategoriModel;
