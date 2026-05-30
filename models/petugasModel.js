const db = require("../config/db");

// Ambil semua petugas
const getAllPetugas = (callback) => {
    db.query("SELECT * FROM petugas ORDER BY created_at DESC", callback);
};

// Ambil petugas by ID
const getPetugasById = (id, callback) => {
    db.query("SELECT * FROM petugas WHERE id_petugas = ?", [id], callback);
};

// Tambah petugas baru
const createPetugas = (data, callback) => {
    const { nama, email, no_hp, bidang, status } = data;
    db.query(
        "INSERT INTO petugas (nama, email, no_hp, bidang, status) VALUES (?, ?, ?, ?, ?)",
        [nama, email, no_hp || null, bidang || null, status || "aktif"],
        callback
    );
};

// Update petugas
const updatePetugas = (id, data, callback) => {
    const { nama, email, no_hp, bidang, status } = data;
    db.query(
        "UPDATE petugas SET nama = ?, email = ?, no_hp = ?, bidang = ?, status = ? WHERE id_petugas = ?",
        [nama, email, no_hp || null, bidang || null, status, id],
        callback
    );
};

// Hapus petugas
const deletePetugas = (id, callback) => {
    db.query("DELETE FROM petugas WHERE id_petugas = ?", [id], callback);
};

module.exports = {
    getAllPetugas,
    getPetugasById,
    createPetugas,
    updatePetugas,
    deletePetugas
};