const db = require("../config/db");

// Ambil semua laporan dengan filter
const getAllLaporan = (params, callback) => {
    let query = "SELECT * FROM laporan WHERE 1=1";
    const values = [];

    if (params.search) {
        query += " AND judul LIKE ?";
        values.push(`%${params.search}%`);
    }
    if (params.status) {
        query += " AND status = ?";
        values.push(params.status);
    }
    if (params.kategori) {
        query += " AND kategori = ?";
        values.push(params.kategori);
    }

    query += " ORDER BY id DESC";
    db.query(query, values, callback);
};

// Ambil laporan by ID
const getLaporanById = (id, callback) => {
    db.query("SELECT * FROM laporan WHERE id = ?", [id], callback);
};

// Update status laporan
const updateStatus = (id, status, callback) => {
    db.query("UPDATE laporan SET status = ? WHERE id = ?", [status, id], callback);
};

// Assign petugas ke laporan
const assignPetugas = (idLaporan, idPetugas, callback) => {
    db.query(
        "UPDATE laporan SET id_petugas = ?, status = 'Diproses' WHERE id = ?",
        [idPetugas, idLaporan],
        callback
    );
};

// Unassign petugas dari laporan
const unassignPetugas = (idLaporan, callback) => {
    db.query(
        "UPDATE laporan SET id_petugas = NULL WHERE id = ?",
        [idLaporan],
        callback
    );
};

module.exports = {
    getAllLaporan,
    getLaporanById,
    updateStatus,
    assignPetugas,
    unassignPetugas
};