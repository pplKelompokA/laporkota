const db = require("../database/database");
const { generateId } = require("../utils/helper");

const KategoriModel = {
    getAll: async (callback) => {
        try {
            const [rows] = await db.query("SELECT * FROM kategori WHERE status_kategori = 'aktif' ORDER BY nama_kategori ASC");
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
                "INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES (?, ?, ?, ?)",
                [id, data.nama_kategori, data.deskripsi_kategori, "aktif"]
            );
            callback(null, result);
        } catch (err) {
            callback(err, null);
        }
    },

    update: async (id, data, callback) => {
        try {
            const [result] = await db.query(
                "UPDATE kategori SET nama_kategori = ?, deskripsi_kategori = ?, status_kategori = ? WHERE id_kategori = ?",
                [data.nama_kategori, data.deskripsi_kategori, data.status_kategori, id]
            );
            callback(null, result);
        } catch (err) {
            callback(err, null);
        }
    },

    delete: async (id, callback) => {
        try {
            const [result] = await db.query(
                "UPDATE kategori SET status_kategori = 'tidak_aktif' WHERE id_kategori = ?",
                [id]
            );
            callback(null, result);
        } catch (err) {
            callback(err, null);
        }
    }
};

module.exports = KategoriModel;
