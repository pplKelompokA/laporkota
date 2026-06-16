const db = require("../database/database");

const Laporan = {
    findAll: async (filter = null, currentUserId = null) => {
        let query = `
            SELECT l.*, l.tanggal_laporan AS tanggal, k.nama_kategori AS kategori, u.nama AS nama_pelapor, u.no_hp AS no_whatsapp, l.status_laporan AS status, f.file_path AS foto,
                   (SELECT COUNT(*) FROM dukungan_laporan d WHERE d.id_laporan = l.id_laporan) AS jumlah_dukungan,
                   EXISTS(SELECT 1 FROM dukungan_laporan d WHERE d.id_laporan = l.id_laporan AND d.id_user = ?) AS didukung_oleh_saya,
                   EXISTS(SELECT 1 FROM bookmark_laporan b WHERE b.id_laporan = l.id_laporan AND b.id_user = ?) AS disimpan_oleh_saya
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            LEFT JOIN users u ON l.id_user = u.id_user
            LEFT JOIN foto_laporan f ON l.id_laporan = f.id_laporan AND f.jenis_foto = 'laporan'
        `;
        let params = [currentUserId, currentUserId];

        if (filter && filter.where) {
            const conditions = [];
            if (filter.where.no_whatsapp) {
                conditions.push("u.no_hp = ?");
                params.push(filter.where.no_whatsapp);
            }
            if (filter.where.nama_pelapor) {
                conditions.push("u.nama = ?");
                params.push(filter.where.nama_pelapor);
            }
            if (filter.where.id_user) {
                conditions.push("l.id_user = ?");
                params.push(filter.where.id_user);
            }
            if (conditions.length > 0) {
                query += " WHERE " + conditions.join(" OR ");
            }
        }

        query += " ORDER BY l.tanggal_laporan DESC";
        const [rows] = await db.query(query, params);
        return rows;
    },

    findById: async (id) => {
        const [rows] = await db.query(
            `SELECT l.*, l.tanggal_laporan AS tanggal, k.nama_kategori AS kategori, u.nama AS nama_pelapor, u.no_hp AS no_whatsapp, l.status_laporan AS status, f.file_path AS foto
             FROM laporan l
             LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
             LEFT JOIN users u ON l.id_user = u.id_user
             LEFT JOIN foto_laporan f ON l.id_laporan = f.id_laporan AND f.jenis_foto = 'laporan'
             WHERE l.id_laporan = ?`,
            [id]
        );
        return rows[0];
    },

    create: async (data) => {
        const { id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude } = data;
        const query = `
            INSERT INTO laporan 
            (id_laporan, id_user, user_id, id_kategori, judul_laporan, judul, deskripsi, lokasi_alamat, latitude, longitude, status_laporan, status) 
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'menunggu', 'menunggu')
        `;
        const params = [id_laporan, id_user, id_user, id_kategori, judul_laporan, judul_laporan, judul_laporan, lokasi_alamat, latitude, longitude];
        await db.query(query, params);
        return { id_laporan, ...data, status_laporan: 'menunggu', status: 'menunggu', user_id: id_user, judul: judul_laporan, deskripsi: judul_laporan };
    },

    getStats: async () => {
        const [rows] = await db.query(`
            SELECT 
                COUNT(*) as total,
                SUM(CASE WHEN DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as hari_ini,
                SUM(CASE WHEN status_laporan = 'menunggu' AND DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as menunggu,
                SUM(CASE WHEN status_laporan = 'diproses' AND DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as diproses,
                SUM(CASE WHEN status_laporan = 'selesai'  AND DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as selesai,
                SUM(CASE WHEN status_laporan = 'ditolak'  AND DATE(created_at) = CURDATE() THEN 1 ELSE 0 END) as ditolak
            FROM laporan
        `);
        return rows[0];
    },

    updateStatus: async (id, status, keterangan = null) => {
        const [result] = await db.query(
            "UPDATE laporan SET status_laporan = ?, status = ?, updated_at = NOW() WHERE id_laporan = ?",
            [status, status, id]
        );
        return result;
    },

    updateLaporanWarga: async (id, judul, deskripsi) => {
        const [result] = await db.query(
            "UPDATE laporan SET judul_laporan = ?, judul = ?, deskripsi = ?, updated_at = NOW() WHERE id_laporan = ?",
            [judul, judul, deskripsi, id]
        );
        return result;
    },

    cancelLaporan: async (id) => {
        const [result] = await db.query(
            "UPDATE laporan SET status_laporan = 'dibatalkan', status = 'Dibatalkan', updated_at = NOW() WHERE id_laporan = ?",
            [id]
        );
        return result;
    },

    assignPetugas: async (id, id_petugas, callback) => {
        try {
            const [result] = await db.query(
                "UPDATE laporan SET id_petugas = ?, status_laporan = 'diproses', status = 'Diproses', updated_at = NOW() WHERE id_laporan = ?",
                [id_petugas, id]
            );

            // Simpan history status
            const id_history = "HST-" + Date.now();
            await db.query(
                `INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan) VALUES (?, ?, 'USR-ADMIN-001', 'diproses', ?)`,
                [id_history, id, `Laporan ditugaskan ke petugas dengan ID ${id_petugas}`]
            );

            callback(null, result);
        } catch (err) {
            callback(err, null);
        }
    },

    unassignPetugas: async (id, callback) => {
        try {
            const [result] = await db.query(
                "UPDATE laporan SET id_petugas = NULL, status_laporan = 'menunggu', status = 'menunggu', updated_at = NOW() WHERE id_laporan = ?",
                [id]
            );

            // Simpan history status
            const id_history = "HST-" + Date.now();
            await db.query(
                `INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan) VALUES (?, ?, 'USR-ADMIN-001', 'menunggu', 'Petugas dilepas dari laporan')`,
                [id_history, id]
            );

            callback(null, result);
        } catch (err) {
            callback(err, null);
        }
    },

    updateStatusLaporan: async (idLaporan, statusLaporan) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            // 1. Update status di tabel laporan
            await connection.query(
                `UPDATE laporan SET status_laporan = ?, updated_at = NOW() WHERE id_laporan = ?`,
                [statusLaporan, idLaporan]
            );
            // 2. Update status di tabel penugasan (jika ada)
            await connection.query(
                `UPDATE penugasan SET status_penugasan = ? WHERE id_laporan = ?`,
                [statusLaporan, idLaporan]
            );
            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    ambilTugasTransaction: async (idLaporan, idUser, idPenugasan) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const checkQuery = `SELECT * FROM penugasan WHERE id_laporan = ? LIMIT 1`;
            const [checkResult] = await connection.query(checkQuery, [idLaporan]);
            if (checkResult.length > 0) {
                throw new Error('Laporan ini sudah diambil petugas lain');
            }
            const insertQuery = `
                INSERT INTO penugasan 
                (id_penugasan, id_laporan, id_user, tanggal_claim, status_penugasan, catatan_petugas)
                VALUES (?, ?, ?, NOW(), 'in_progress', 'Tugas diambil oleh petugas')
            `;
            await connection.query(insertQuery, [idPenugasan, idLaporan, idUser]);
            const updateQuery = `
                UPDATE laporan
                SET status_laporan = 'in_progress', updated_at = NOW()
                WHERE id_laporan = ?
            `;
            await connection.query(updateQuery, [idLaporan]);
            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    },

    saveFotoBukti: async (idFoto, idLaporan, idUser, filePath, catatan) => {
        const connection = await db.getConnection();
        try {
            await connection.beginTransaction();
            const insertFotoQuery = `
                INSERT INTO foto_laporan (id_foto, id_laporan, id_user, file_path, jenis_foto)
                VALUES (?, ?, ?, ?, 'bukti_perbaikan')
            `;
            await connection.query(insertFotoQuery, [idFoto, idLaporan, idUser, filePath]);
            if (catatan) {
                const updateCatatanQuery = `
                    UPDATE penugasan 
                    SET catatan_petugas = ? 
                    WHERE id_laporan = ? AND id_user = ?
                `;
                await connection.query(updateCatatanQuery, [catatan, idLaporan, idUser]);
            }
            await connection.commit();
            return true;
        } catch (error) {
            await connection.rollback();
            throw error;
        } finally {
            connection.release();
        }
    }
};

module.exports = Laporan;
