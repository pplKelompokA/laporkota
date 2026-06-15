const db = require("../database/database");

const User = {
    create: async (userData) => {
        const { nama, no_hp, password } = userData;
        const id_user = "USR-" + Date.now();
        const query = "INSERT INTO users (id_user, nama, no_hp, password) VALUES (?, ?, ?, ?)";
        await db.query(query, [id_user, nama, no_hp, password]);
        return { id: id_user, nama, no_hp };
    },

    findByWhatsApp: async (no_hp) => {
        const [rows] = await db.query("SELECT * FROM users WHERE no_hp = ?", [no_hp]);
        return rows[0];
    },

    findByEmail: async (email) => {
        const [rows] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
        return rows[0];
    },

    findById: async (id) => {
        const [rows] = await db.query(
            "SELECT id_user AS id, nama, no_hp, id_role AS role, created_at FROM users WHERE id_user = ?",
            [id]
        );
        return rows[0];
    }
};

module.exports = User;
