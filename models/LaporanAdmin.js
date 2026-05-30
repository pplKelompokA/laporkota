const db = require("../config/db");

const LaporanAdminModel = {
    // Get all laporan admin
    getAll: (callback) => {
        const query = "SELECT * FROM laporan_admin ORDER BY votes DESC, tanggal DESC";
        db.query(query, callback);
    },

    // Get laporan admin by ID
    getById: (id, callback) => {
        const query = "SELECT * FROM laporan_admin WHERE _id = ?";
        db.query(query, [id], callback);
    },

    // Get recent activities
    getActivities: (limit = 5, callback) => {
        const query = `
            SELECT CONCAT('Laporan ', judul, ' diperbarui ke ', status) as pesan,
                   DATE_FORMAT(updated_at, '%e %b %Y %H:%i') as waktu,
                   _id
            FROM laporan_admin
            ORDER BY updated_at DESC
            LIMIT ?
        `;
        db.query(query, [limit], callback);
    }
};

module.exports = LaporanAdminModel;
