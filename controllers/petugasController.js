const petugasModel = require("../models/petugasModel");

// GET semua petugas
const getAllPetugas = (req, res) => {
    petugasModel.getAllPetugas((err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Gagal mengambil data petugas", error: err.message });
        }
        res.json({ success: true, data: results });
    });
};

// GET petugas by ID
const getPetugasById = (req, res) => {
    const { id } = req.params;
    petugasModel.getPetugasById(id, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Gagal mengambil data petugas" });
        }
        if (results.length === 0) {
            return res.status(404).json({ success: false, message: "Petugas tidak ditemukan" });
        }
        res.json({ success: true, data: results[0] });
    });
};

// POST tambah petugas
const createPetugas = (req, res) => {
    const { nama, email, no_hp, bidang, status, password } = req.body;
    if (!nama || !email) {
        return res.status(400).json({ success: false, message: "Nama dan email wajib diisi" });
    }
    petugasModel.createPetugas({ nama, email, no_hp, bidang, status, password }, (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(400).json({ success: false, message: "Email sudah terdaftar" });
            }
            return res.status(500).json({ success: false, message: "Gagal menambah petugas" });
        }
        res.status(201).json({ success: true, message: "Petugas berhasil ditambahkan", id: result.insertId });
    });
};

// PUT update petugas
const updatePetugas = (req, res) => {
    const { id } = req.params;
    const { nama, email, no_hp, bidang, status, password } = req.body;
    if (!nama || !email) {
        return res.status(400).json({ success: false, message: "Nama dan email wajib diisi" });
    }
    petugasModel.updatePetugas(id, { nama, email, no_hp, bidang, status, password }, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Gagal mengupdate petugas" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Petugas tidak ditemukan" });
        }
        res.json({ success: true, message: "Petugas berhasil diupdate" });
    });
};

// DELETE hapus petugas
const deletePetugas = (req, res) => {
    const { id } = req.params;
    petugasModel.deletePetugas(id, (err, result) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Gagal menghapus petugas" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Petugas tidak ditemukan" });
        }
        res.json({ success: true, message: "Petugas berhasil dihapus" });
    });
};

module.exports = {
    getAllPetugas,
    getPetugasById,
    createPetugas,
    updatePetugas,
    deletePetugas
};