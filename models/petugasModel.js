const db = require("../database/database");

// Ambil semua petugas
const getAllPetugas = async (callback) => {
    try {
        const [rows] = await db.query("SELECT * FROM petugas ORDER BY created_at DESC");
        callback(null, rows);
    } catch (err) {
        callback(err, null);
    }
};

// Ambil petugas by ID
const getPetugasById = async (id, callback) => {
    try {
        const [rows] = await db.query("SELECT * FROM petugas WHERE id_petugas = ?", [id]);
        callback(null, rows);
    } catch (err) {
        callback(err, null);
    }
};

// Tambah petugas baru
const createPetugas = async (data, callback) => {
    try {
        const { nama, email, no_hp, bidang, status } = data;
        const [result] = await db.query(
            "INSERT INTO petugas (nama, email, no_hp, bidang, status) VALUES (?, ?, ?, ?, ?)",
            [nama, email, no_hp || null, bidang || null, status || "aktif"]
        );
        callback(null, result);
    } catch (err) {
        callback(err, null);
    }
};

// Update petugas
const updatePetugas = async (id, data, callback) => {
    try {
        const { nama, email, no_hp, bidang, status } = data;
        const [result] = await db.query(
            "UPDATE petugas SET nama = ?, email = ?, no_hp = ?, bidang = ?, status = ? WHERE id_petugas = ?",
            [nama, email, no_hp || null, bidang || null, status, id]
        );
        callback(null, result);
    } catch (err) {
        callback(err, null);
    }
};

// Hapus petugas
const deletePetugas = async (id, callback) => {
    try {
        const [result] = await db.query("DELETE FROM petugas WHERE id_petugas = ?", [id]);
        callback(null, result);
    } catch (err) {
        callback(err, null);
    }
};

module.exports = {
    getAllPetugas,
    getPetugasById,
    createPetugas,
    updatePetugas,
    deletePetugas
};