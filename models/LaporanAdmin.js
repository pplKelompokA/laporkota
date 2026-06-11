const db = require("../database/database");

// LaporanAdmin menggunakan tabel laporan yang sudah ada (tabel laporan_admin tidak ada di DB)
const LaporanAdminModel = {
    // Get all laporan sorted by dukungan terbanyak
    getAll: async (callback) => {
        try {
            const [rows] = await db.query(`
                SELECT l.id_laporan, l.judul_laporan, l.status_laporan, l.tanggal_laporan,
                       l.lokasi_alamat, k.nama_kategori,
                       COUNT(dl.id_dukungan) as votes,
                       u.nama as nama_pelapor
                FROM laporan l
                LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
                LEFT JOIN dukungan_laporan dl ON l.id_laporan = dl.id_laporan
                LEFT JOIN users u ON l.id_user = u.id_user
                GROUP BY l.id_laporan
                ORDER BY votes DESC, l.tanggal_laporan DESC
            `);
            callback(null, rows);
        } catch (err) {
            callback(err, null);
        }
    },

    // Get laporan by ID
    getById: async (id, callback) => {
        try {
            const [rows] = await db.query(`
                SELECT l.*, k.nama_kategori,
                       COUNT(dl.id_dukungan) as votes,
                       u.nama as nama_pelapor, u.no_hp as no_whatsapp
                FROM laporan l
                LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
                LEFT JOIN dukungan_laporan dl ON l.id_laporan = dl.id_laporan
                LEFT JOIN users u ON l.id_user = u.id_user
                WHERE l.id_laporan = ?
                GROUP BY l.id_laporan
            `, [id]);
            callback(null, rows);
        } catch (err) {
            callback(err, null);
        }
    },

    // Get recent activities
    getActivities: async (limit = 5, callback) => {
        try {
            const [rows] = await db.query(`
                SELECT CONCAT('Laporan ', l.judul_laporan, ' - ', l.status_laporan) as pesan,
                       DATE_FORMAT(l.updated_at, '%e %b %Y %H:%i') as waktu,
                       l.id_laporan as _id
                FROM laporan l
                ORDER BY l.updated_at DESC
                LIMIT ?
            `, [limit]);
            callback(null, rows);
        } catch (err) {
            callback(err, null);
        }
    }
};

module.exports = LaporanAdminModel;
