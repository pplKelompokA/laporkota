const laporanModel = require("../models/Laporan");
const petugasModel = require("../models/petugasModel");

// PUT /laporan/:id/assign → assign petugas ke laporan
const assignPetugas = (req, res) => {
    const { id } = req.params;
    const { id_petugas } = req.body;

    if (!id_petugas) {
        return res.status(400).json({ success: false, message: "id_petugas wajib diisi" });
    }

    // Cek dulu petugasnya ada atau tidak
    petugasModel.getPetugasById(id_petugas, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Gagal mengecek data petugas" });
        }
        if (results.length === 0) {
            return res.status(404).json({ success: false, message: "Petugas tidak ditemukan" });
        }

        // Assign ke laporan
        laporanModel.assignPetugas(id, id_petugas, (err, result) => {
            if (err) {
                return res.status(500).json({ success: false, message: "Gagal assign petugas" });
            }
            if (result.affectedRows === 0) {
                return res.status(404).json({ success: false, message: "Laporan tidak ditemukan" });
            }
            res.json({
                success: true,
                message: `Laporan berhasil di-assign ke petugas`,
                data: { id_laporan: id, id_petugas, status: "Diproses" }
            });
        });
    });
};

// PUT /laporan/:id/unassign → lepas petugas dari laporan
const unassignPetugas = (req, res) => {
    const { id } = req.params;

    laporanModel.unassignPetugas(id, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Gagal unassign petugas" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Laporan tidak ditemukan" });
        }
        res.json({ success: true, message: "Petugas berhasil di-unassign dari laporan" });
    });
};

// GET /laporan/:id/petugas → lihat petugas yang handle laporan ini
const getPetugasLaporan = (req, res) => {
    const { id } = req.params;

    const query = `
        SELECT 
            l.id, l.judul, l.status, l.id_petugas,
            p.nama AS nama_petugas,
            p.email AS email_petugas,
            p.bidang AS bidang_petugas,
            p.no_hp AS no_hp_petugas
        FROM laporan l
        LEFT JOIN petugas p ON l.id_petugas = p.id_petugas
        WHERE l.id = ?
    `;

    require("../config/db").query(query, [id], (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Gagal mengambil data" });
        }
        if (results.length === 0) {
            return res.status(404).json({ success: false, message: "Laporan tidak ditemukan" });
        }
        res.json({ success: true, data: results[0] });
    });
};

module.exports = {
    assignPetugas,
    unassignPetugas,
    getPetugasLaporan
};