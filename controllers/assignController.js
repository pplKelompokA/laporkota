const laporanModel = require("../models/laporanModel");
const petugasModel = require("../models/petugasModel");
const db = require("../database/database");

// PUT /laporan/:id/assign → assign petugas ke laporan
const assignPetugas = (req, res) => {
    const { id } = req.params;
    const { id_petugas } = req.body;

    if (!id_petugas) {
        return res.status(400).json({ success: false, message: "id_petugas wajib diisi" });
    }

    petugasModel.getPetugasById(id_petugas, (err, results) => {
        if (err) return res.status(500).json({ success: false, message: "Gagal mengecek data petugas" });
        if (results.length === 0) return res.status(404).json({ success: false, message: "Petugas tidak ditemukan" });

        laporanModel.assignPetugas(id, id_petugas, (err, result) => {
            if (err) return res.status(500).json({ success: false, message: "Gagal assign petugas" });
            if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Laporan tidak ditemukan" });
            res.json({
                success: true,
                message: "Laporan berhasil di-assign ke petugas",
                data: { id_laporan: id, id_petugas, status_laporan: "diproses" }
            });
        });
    });
};

// PUT /laporan/:id/unassign → lepas petugas dari laporan
const unassignPetugas = (req, res) => {
    const { id } = req.params;

    laporanModel.unassignPetugas(id, (err, result) => {
        if (err) return res.status(500).json({ success: false, message: "Gagal unassign petugas" });
        if (result.affectedRows === 0) return res.status(404).json({ success: false, message: "Laporan tidak ditemukan" });
        res.json({ success: true, message: "Petugas berhasil di-unassign dari laporan" });
    });
};

// GET /laporan/:id/petugas → lihat petugas yang handle laporan ini
const getPetugasLaporan = async (req, res) => {
    const { id } = req.params;
    try {
        const [results] = await db.query(`
            SELECT 
                l.id_laporan, l.judul_laporan, l.status_laporan,
                p.id_penugasan, p.status_penugasan, p.tanggal_claim,
                u.id_user, u.nama AS nama_petugas,
                u.email AS email_petugas,
                u.no_hp AS no_hp_petugas
            FROM laporan l
            LEFT JOIN penugasan p ON l.id_laporan = p.id_laporan AND p.status_penugasan = 'aktif'
            LEFT JOIN users u ON p.id_user = u.id_user
            WHERE l.id_laporan = ?
        `, [id]);

        if (results.length === 0) {
            return res.status(404).json({ success: false, message: "Laporan tidak ditemukan" });
        }
        res.json({ success: true, data: results[0] });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = { assignPetugas, unassignPetugas, getPetugasLaporan };