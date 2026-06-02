const Laporan = require("../models/Laporan");
const User = require("../models/User");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../database/database");

// Konfigurasi Multer
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = "./public/uploads";
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage: storage }).single("foto");

const getAllLaporan = async (req, res) => {
    try {
        const data = await Laporan.findAll();
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getLaporanById = async (req, res) => {
    try {
        const data = await Laporan.findById(req.params.id);
        if (!data) return res.status(404).json({ message: "Laporan tidak ditemukan" });
        res.json({ success: true, data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const createLaporan = (req, res) => {
    upload(req, res, async (err) => {
        if (err) {
            return res.status(500).json({ success: false, message: "File upload gagal: " + err.message });
        }

        try {
            const { id_kategori, judul_laporan, lokasi_alamat, latitude, longitude } = req.body;
            const id_user = req.user?.id;

            if (!id_user) {
                return res.status(401).json({ success: false, message: "Akses ditolak. Silakan login." });
            }

            if (!id_kategori || !judul_laporan || !latitude || !longitude) {
                return res.status(400).json({
                    success: false,
                    message: "Kategori, judul, dan lokasi GPS wajib diisi."
                });
            }

            const id_laporan = "LAP-" + Date.now();

            // Simpan foto ke tabel foto_laporan jika ada
            const newLaporan = await Laporan.create({
                id_laporan,
                id_user,
                id_kategori,
                judul_laporan,
                lokasi_alamat: lokasi_alamat || "",
                latitude,
                longitude
            });

            // Jika ada foto, simpan ke tabel foto_laporan
            if (req.file) {
                const id_foto = "FOT-" + Date.now();
                await db.query(
                    "INSERT INTO foto_laporan (id_foto, id_laporan, id_user, file_path, jenis_foto) VALUES (?, ?, ?, ?, ?)",
                    [id_foto, id_laporan, id_user, req.file.filename, "laporan"]
                );
            }

            return res.status(201).json({
                success: true,
                message: "Laporan berhasil dikirim",
                data: newLaporan
            });
        } catch (error) {
            console.error("ERROR createLaporan:", error);
            return res.status(500).json({ success: false, message: error.message });
        }
    });
};

const getStats = async (req, res) => {
    try {
        const stats = await Laporan.getStats();
        res.json({ success: true, data: stats });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const uploadBuktiFoto = async (req, res) => {
    const { id } = req.params;
    try {
        const laporan = await Laporan.findById(id);
        if (!laporan) {
            return res.status(404).json({ success: false, message: "Laporan tidak ditemukan." });
        }
        res.json({ success: true, message: "Upload bukti foto berhasil." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getLaporanHistory = async (req, res) => {
    try {
        const { wa } = req.query;
        if (!wa || wa.trim() === "") {
            return res.status(400).json({ error: "Nomor HP wajib diisi." });
        }
        const laporan = await Laporan.findAll({ where: { no_whatsapp: wa } });
        if (laporan.length === 0) {
            return res.status(404).json({ message: "Riwayat laporan tidak ditemukan." });
        }
        res.json({ success: true, data: laporan });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateDeskripsi = async (req, res) => {
    try {
        const { id } = req.params;
        const { judul_laporan } = req.body;

        if (!judul_laporan || judul_laporan.trim() === "") {
            return res.status(400).json({ success: false, message: "Judul laporan tidak boleh kosong." });
        }

        const laporan = await Laporan.findById(id);
        if (!laporan) {
            return res.status(404).json({ success: false, message: "Laporan tidak ditemukan." });
        }

        const statusLower = laporan.status_laporan ? laporan.status_laporan.toLowerCase() : '';
        const allowedStatuses = ['menunggu', 'belum diverifikasi'];
        if (!allowedStatuses.includes(statusLower)) {
            return res.status(403).json({ success: false, message: "Laporan tidak dapat diedit karena sudah diverifikasi." });
        }

        await db.query("UPDATE laporan SET judul_laporan = ? WHERE id_laporan = ?", [judul_laporan, id]);
        res.json({ success: true, message: "Laporan berhasil diperbarui." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const cancelLaporan = async (req, res) => {
    try {
        const { id } = req.params;
        const { alasan } = req.body;

        const laporan = await Laporan.findById(id);
        if (!laporan) {
            return res.status(404).json({ success: false, message: "Laporan tidak ditemukan." });
        }

        const statusLower = laporan.status_laporan ? laporan.status_laporan.toLowerCase() : '';
        const allowedStatuses = ['menunggu', 'belum diverifikasi', 'menunggu verifikasi'];
        if (!allowedStatuses.includes(statusLower)) {
            return res.status(400).json({
                success: false,
                message: `Laporan tidak bisa dibatalkan karena statusnya sudah '${laporan.status_laporan}'.`
            });
        }

        const alasanFinal = alasan || "Fasilitas sudah diperbaiki mandiri";
        await Laporan.cancelLaporan(id, alasanFinal);

        res.json({
            success: true,
            message: "Laporan berhasil dibatalkan.",
            data: { id_laporan: id, status_laporan: "dibatalkan", alasan_pembatalan: alasanFinal }
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const getLaporanku = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            return res.status(401).json({ success: false, message: "Akses ditolak. Silakan login terlebih dahulu." });
        }

        const laporan = await Laporan.findAll({ where: { id_user: req.user.id } });

        res.json({ success: true, data: laporan });
    } catch (err) {
        console.error("getLaporanku Error:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

module.exports = {
    getAllLaporan,
    getLaporanById,
    createLaporan,
    getStats,
    getLaporanHistory,
    updateDeskripsi,
    cancelLaporan,
    getLaporanku,
    uploadBuktiFoto
};
