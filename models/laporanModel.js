const db = require("../database/database");

// Assign petugas ke laporan via tabel penugasan
const assignPetugas = async (idLaporan, idPetugas, callback) => {
    try {
        const id_penugasan = "PGS-" + Date.now();
        const [result] = await db.query(
            `INSERT INTO penugasan (id_penugasan, id_laporan, id_user, status_penugasan)
             VALUES (?, ?, ?, 'aktif')
             ON DUPLICATE KEY UPDATE id_user = ?, status_penugasan = 'aktif'`,
            [id_penugasan, idLaporan, idPetugas, idPetugas]
        );
        // Update status laporan juga
        await db.query(
            "UPDATE laporan SET status_laporan = 'diproses' WHERE id_laporan = ?",
            [idLaporan]
        );
        callback(null, { affectedRows: result.affectedRows });
    } catch (err) {
        callback(err, null);
    }
};

// Unassign petugas dari laporan
const unassignPetugas = async (idLaporan, callback) => {
    try {
        const [result] = await db.query(
            "UPDATE penugasan SET status_penugasan = 'selesai' WHERE id_laporan = ?",
            [idLaporan]
        );
        callback(null, { affectedRows: result.affectedRows });
    } catch (err) {
        callback(err, null);
    }
};

module.exports = { assignPetugas, unassignPetugas };