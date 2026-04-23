const db = require("../config/db");
const { generateId } = require("../utils/helper");

// Laporan Model
const LaporanModel = {
    // Get all with filters
    getAll: (filters = {}, callback) => {
        let query = `SELECT l.*, k.nama_kategori, u.nama as nama_user 
                    FROM laporan l 
                    JOIN kategori k ON l.id_kategori = k.id_kategori
                    LEFT JOIN users u ON l.id_user = u.id_user
                    WHERE 1=1`;
        const params = [];

        if (filters.status) {
            query += " AND l.status_laporan = ?";
            params.push(filters.status);
        }

        if (filters.kategori) {
            query += " AND l.id_kategori = ?";
            params.push(filters.kategori);
        }

        if (filters.search) {
            query += " AND (l.judul_laporan LIKE ? OR l.lokasi_alamat LIKE ?)";
            params.push(`%${filters.search}%`, `%${filters.search}%`);
        }

        query += " ORDER BY l.tanggal_laporan DESC LIMIT ? OFFSET ?";
        params.push(filters.limit || 10, filters.offset || 0);

        db.query(query, params, callback);
    },

    // Get by ID
    getById: (id, callback) => {
        const query = `SELECT l.*, k.nama_kategori, u.nama as nama_user, u.email as email_user
                      FROM laporan l
                      JOIN kategori k ON l.id_kategori = k.id_kategori
                      LEFT JOIN users u ON l.id_user = u.id_user
                      WHERE l.id_laporan = ?`;
        db.query(query, [id], callback);
    },

    // Create
    create: (data, callback) => {
        const id = generateId("LPR");
        const query = `INSERT INTO laporan 
                      (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan) 
                      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())`;
        db.query(query, 
            [id, data.id_user, data.id_kategori, data.judul_laporan, data.lokasi_alamat, data.latitude, data.longitude, "menunggu"],
            callback);
    },

    // Update status
    updateStatus: (id, status, callback) => {
        let updateData = {};
        if (status === "diproses") {
            updateData.query = "UPDATE laporan SET status_laporan = ?, tanggal_verifikasi = NOW() WHERE id_laporan = ?";
            updateData.params = [status, id];
        } else if (status === "selesai") {
            updateData.query = "UPDATE laporan SET status_laporan = ?, tanggal_selesai = NOW() WHERE id_laporan = ?";
            updateData.params = [status, id];
        } else {
            updateData.query = "UPDATE laporan SET status_laporan = ? WHERE id_laporan = ?";
            updateData.params = [status, id];
        }
        db.query(updateData.query, updateData.params, callback);
    },

    // Update
    update: (id, data, callback) => {
        const query = `UPDATE laporan SET 
                       judul_laporan = ?, lokasi_alamat = ?, id_kategori = ? 
                       WHERE id_laporan = ?`;
        db.query(query, [data.judul_laporan, data.lokasi_alamat, data.id_kategori, id], callback);
    },

    // Get total count
    getTotal: (callback) => {
        const query = "SELECT COUNT(*) as total FROM laporan";
        db.query(query, callback);
    },

    // Get count by status
    getCountByStatus: (callback) => {
        const query = `SELECT status_laporan, COUNT(*) as count 
                      FROM laporan 
                      GROUP BY status_laporan`;
        db.query(query, callback);
    },

    // Get count by category
    getCountByCategory: (callback) => {
        const query = `SELECT k.nama_kategori, COUNT(l.id_laporan) as count 
                      FROM laporan l 
                      RIGHT JOIN kategori k ON l.id_kategori = k.id_kategori 
                      GROUP BY l.id_kategori`;
        db.query(query, callback);
    }
};

module.exports = LaporanModel;
