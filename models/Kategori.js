const db = require("../config/db");
const { generateId } = require("../utils/helper");

// Kategori Model
const KategoriModel = {
    // Get all categories
    getAll: (callback) => {
        const query = "SELECT * FROM kategori WHERE status_kategori = 'aktif'";
        db.query(query, callback);
    },

    // Get by ID
    getById: (id, callback) => {
        const query = "SELECT * FROM kategori WHERE id_kategori = ?";
        db.query(query, [id], callback);
    },

    // Create
    create: (data, callback) => {
        const id = generateId("KAT");
        const query = "INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES (?, ?, ?, ?)";
        db.query(query, [id, data.nama_kategori, data.deskripsi_kategori, "aktif"], callback);
    },

    // Update
    update: (id, data, callback) => {
        const query = "UPDATE kategori SET nama_kategori = ?, deskripsi_kategori = ?, status_kategori = ? WHERE id_kategori = ?";
        db.query(query, [data.nama_kategori, data.deskripsi_kategori, data.status_kategori, id], callback);
    },

    // Delete
    delete: (id, callback) => {
        const query = "UPDATE kategori SET status_kategori = 'tidak_aktif' WHERE id_kategori = ?";
        db.query(query, [id], callback);
    }
};

module.exports = KategoriModel;
