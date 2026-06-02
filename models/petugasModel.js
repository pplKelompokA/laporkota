const db = require("../database/database");

// Petugas adalah users dengan id_role yang mengandung 'petugas'
// Tabel petugas tidak ada di DB — data ada di tabel users + roles

const getAllPetugas = async (callback) => {
    try {
        const [rows] = await db.query(
            `SELECT u.id_user, u.nama, u.email, u.no_hp, u.status_akun, r.nama_role
             FROM users u
             JOIN roles r ON u.id_role = r.id_role
             WHERE r.nama_role = 'petugas'
             ORDER BY u.nama ASC`
        );
        callback(null, rows);
    } catch (err) {
        callback(err, null);
    }
};

const getPetugasById = async (id, callback) => {
    try {
        const [rows] = await db.query(
            `SELECT u.id_user, u.nama, u.email, u.no_hp, u.status_akun, r.nama_role
             FROM users u
             JOIN roles r ON u.id_role = r.id_role
             WHERE u.id_user = ? AND r.nama_role = 'petugas'`,
            [id]
        );
        callback(null, rows);
    } catch (err) {
        callback(err, null);
    }
};

const createPetugas = async (data, callback) => {
    try {
        const { nama, email, no_hp } = data;
        // Cari id_role untuk 'petugas'
        const [roles] = await db.query("SELECT id_role FROM roles WHERE nama_role = 'petugas' LIMIT 1");
        if (!roles.length) return callback(new Error("Role petugas tidak ditemukan"), null);

        const id_role = roles[0].id_role;
        const id_user = "USR-" + Date.now();
        const bcrypt = require("bcryptjs");
        const defaultPass = await bcrypt.hash("petugas123", 10);

        const [result] = await db.query(
            "INSERT INTO users (id_user, id_role, nama, email, no_hp, password, status_akun) VALUES (?, ?, ?, ?, ?, ?, 'aktif')",
            [id_user, id_role, nama, email, no_hp || null, defaultPass]
        );
        callback(null, { insertId: id_user });
    } catch (err) {
        callback(err, null);
    }
};

const updatePetugas = async (id, data, callback) => {
    try {
        const { nama, email, no_hp, status } = data;
        const [result] = await db.query(
            "UPDATE users SET nama = ?, email = ?, no_hp = ?, status_akun = ? WHERE id_user = ?",
            [nama, email, no_hp || null, status || 'aktif', id]
        );
        callback(null, result);
    } catch (err) {
        callback(err, null);
    }
};

const deletePetugas = async (id, callback) => {
    try {
        // Soft delete: ubah status_akun
        const [result] = await db.query(
            "UPDATE users SET status_akun = 'nonaktif' WHERE id_user = ?",
            [id]
        );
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