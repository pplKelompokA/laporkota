const db = require("../config/db");

const LaporanModel = {
    // Get all laporan with filters
    getAll: (filters = {}, callback) => {
        let query = "SELECT * FROM laporan WHERE 1=1";
        const params = [];

        if (filters.search) {
            query += " AND judul LIKE ?";
            params.push(`%${filters.search}%`);
        }

        if (filters.status && filters.status !== 'semua') {
            query += " AND status = ?";
            params.push(filters.status);
        }

        if (filters.kategori && filters.kategori !== 'semua') {
            query += " AND kategori = ?";
            params.push(filters.kategori);
        }

        query += " ORDER BY tanggal DESC";

        if (filters.limit) {
            query += " LIMIT ? OFFSET ?";
            params.push(filters.limit, filters.offset || 0);
        }

        db.query(query, params, callback);
    },

    // Get laporan by ID
    getById: (id, callback) => {
        const query = "SELECT * FROM laporan WHERE id = ?";
        db.query(query, [id], callback);
    },

    // Get all status options
    getStatusOptions: (callback) => {
        const query = "SELECT DISTINCT status FROM laporan ORDER BY status";
        db.query(query, callback);
    },

    // Get all kategori options
    getKategoriOptions: (callback) => {
        const query = "SELECT DISTINCT kategori FROM laporan ORDER BY kategori";
        db.query(query, callback);
    },

    // Get total count with filters
    getTotal: (filters = {}, callback) => {
        let query = "SELECT COUNT(*) as total FROM laporan WHERE 1=1";
        const params = [];

        if (filters.search) {
            query += " AND judul LIKE ?";
            params.push(`%${filters.search}%`);
        }

        if (filters.status && filters.status !== 'semua') {
            query += " AND status = ?";
            params.push(filters.status);
        }

        if (filters.kategori && filters.kategori !== 'semua') {
            query += " AND kategori = ?";
            params.push(filters.kategori);
        }

        db.query(query, params, callback);
    },

    // Assign petugas ke laporan
    assignPetugas: (idLaporan, idPetugas, callback) => {
        db.query(
            "UPDATE laporan SET id_petugas = ?, status = 'Diproses' WHERE id = ?",
            [idPetugas, idLaporan],
            callback
        );
    },

    // Unassign petugas dari laporan
    unassignPetugas: (idLaporan, callback) => {
        db.query(
            "UPDATE laporan SET id_petugas = NULL WHERE id = ?",
            [idLaporan],
            callback
        );
    }
};

module.exports = LaporanModel;