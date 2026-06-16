const db = require("../database/database");
const bcrypt = require("bcryptjs");

// Ambil semua petugas (dari tabel users dengan role petugas)
const getAllPetugas = async (callback) => {
    try {
        const [rows] = await db.query(`
            SELECT u.id_user as id_petugas, u.id_user, u.nama, u.email, u.no_hp, u.alamat as bidang, u.status_akun as status, r.nama_role 
            FROM users u
            JOIN roles r ON u.id_role = r.id_role
            WHERE r.nama_role = 'petugas'
            ORDER BY u.created_at DESC
        `);
        callback(null, rows);
    } catch (err) {
        callback(err, null);
    }
};

// Ambil petugas by ID
const getPetugasById = async (id, callback) => {
    try {
        const [rows] = await db.query(`
            SELECT u.id_user as id_petugas, u.id_user, u.nama, u.email, u.no_hp, u.alamat as bidang, u.status_akun as status, r.nama_role 
            FROM users u
            JOIN roles r ON u.id_role = r.id_role
            WHERE u.id_user = ? AND r.nama_role = 'petugas'
        `, [id]);
        callback(null, rows);
    } catch (err) {
        callback(err, null);
    }
};

// Tambah petugas baru
const createPetugas = async (data, callback) => {
    try {
        const { nama, email, no_hp, bidang, status, password } = data;
        
        // Cari id_role untuk 'petugas'
        const [roles] = await db.query("SELECT id_role FROM roles WHERE nama_role = 'petugas' LIMIT 1");
        if (!roles.length) return callback(new Error("Role petugas tidak ditemukan"), null);
        const id_role = roles[0].id_role;
        const id_user = "USR-" + Date.now();
        
        const hashedPass = password ? await bcrypt.hash(password, 10) : await bcrypt.hash("petugas123", 10);

        const [result] = await db.query(
            "INSERT INTO users (id_user, id_role, nama, email, no_hp, alamat, status_akun, password) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
            [id_user, id_role, nama, email, no_hp || null, bidang || null, status || "aktif", hashedPass]
        );
        callback(null, { insertId: id_user });
    } catch (err) {
        callback(err, null);
    }
};

// Update petugas
const updatePetugas = async (id, data, callback) => {
    try {
        const { nama, email, no_hp, bidang, status, password } = data;
        let query = "UPDATE users SET nama = ?, email = ?, no_hp = ?, alamat = ?, status_akun = ? WHERE id_user = ?";
        let params = [nama, email, no_hp || null, bidang || null, status, id];

        if (password) {
            const hashedPass = await bcrypt.hash(password, 10);
            query = "UPDATE users SET nama = ?, email = ?, no_hp = ?, alamat = ?, status_akun = ?, password = ? WHERE id_user = ?";
            params = [nama, email, no_hp || null, bidang || null, status, hashedPass, id];
        }

        const [result] = await db.query(query, params);
        callback(null, result);
    } catch (err) {
        callback(err, null);
    }
};

// Hapus petugas
const deletePetugas = async (id, callback) => {
    try {
        // Soft delete: ubah status_akun jadi nonaktif atau hapus beneran
        const [result] = await db.query("DELETE FROM users WHERE id_user = ?", [id]);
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