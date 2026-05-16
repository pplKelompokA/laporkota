const db = require("../config/db");

const User = {
    create: async (userData) => {
        const { nama_lengkap, nomor_whatsapp, password } = userData;
        const query = "INSERT INTO users (nama_lengkap, nomor_whatsapp, password) VALUES (?, ?, ?)";
        const [result] = await db.query(query, [nama_lengkap, nomor_whatsapp, password]);
        return { id: result.insertId, ...userData };
    },

    findByWhatsApp: async (nomor_whatsapp) => {
        const [rows] = await db.query("SELECT * FROM users WHERE nomor_whatsapp = ?", [nomor_whatsapp]);
        return rows[0];
    },

    findById: async (id) => {
        const [rows] = await db.query("SELECT id, nama_lengkap AS nama, nomor_whatsapp, role, created_at FROM users WHERE id = ?", [id]);
        return rows[0];
    }
};

module.exports = User;
