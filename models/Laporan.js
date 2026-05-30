const db = require("../config/db");

const Laporan = {
    findAll: async (filter = null) => {
        let query = "SELECT * FROM laporan";
        let params = [];

        if (filter && filter.where) {
            if (filter.where.no_whatsapp && filter.where.nama_pelapor) {
                query += " WHERE no_whatsapp = ? OR nama_pelapor = ?";
                params.push(filter.where.no_whatsapp, filter.where.nama_pelapor);
            } else if (filter.where.no_whatsapp) {
                query += " WHERE no_whatsapp = ?";
                params.push(filter.where.no_whatsapp);
            }
        }

        query += " ORDER BY created_at DESC";
        const [rows] = await db.query(query, params);
        return rows;
    },

    findById: async (id) => {
        const [rows] = await db.query("SELECT * FROM laporan WHERE id_laporan = ?", [id]);
        return rows[0];
    },

    create: async (data) => {
        const { id_laporan, nama_pelapor, kategori, deskripsi, no_whatsapp, latitude, longitude, foto } = data;
        const query = `
            INSERT INTO laporan 
            (id_laporan, nama_pelapor, kategori, deskripsi, no_whatsapp, latitude, longitude, foto, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'menunggu')
        `;
        const params = [id_laporan, nama_pelapor, kategori, deskripsi, no_whatsapp, latitude, longitude, foto];
        await db.query(query, params);
        return { id_laporan, ...data, status: 'menunggu' };
    },

    getStats: async () => {
        const query = `
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as hari_ini,
                SUM(CASE WHEN status = 'menunggu' THEN 1 ELSE 0 END) as menunggu,
                SUM(CASE WHEN status = 'diproses' THEN 1 ELSE 0 END) as diproses,
                SUM(CASE WHEN status = 'selesai' THEN 1 ELSE 0 END) as selesai,
                SUM(CASE WHEN status = 'ditolak' THEN 1 ELSE 0 END) as ditolak
            FROM laporan
        `;
        const [rows] = await db.query(query);
        return rows[0];
    },

    updateDeskripsi: async (id, deskripsi) => {
        const query = "UPDATE laporan SET deskripsi = ? WHERE id_laporan = ?";
        const [result] = await db.query(query, [deskripsi, id]);
        return result;
    },

    cancelLaporan: async (id, alasan) => {
        const query = "UPDATE laporan SET status = 'dibatalkan', alasan_pembatalan = ? WHERE id_laporan = ?";
        const [result] = await db.query(query, [alasan, id]);
        return result;
    }
};

module.exports = Laporan;
