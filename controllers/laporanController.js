const Laporan = require("../models/Laporan");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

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
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const getLaporanById = async (req, res) => {
    try {
        const data = await Laporan.findById(req.params.id);
        if (!data) return res.status(404).json({ message: "Laporan tidak ditemukan" });
        res.json(data);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const createLaporan = (req, res) => {
    upload(req, res, async (err) => {
        if (err) return res.status(500).json({ error: err.message });

        try {
            const { nama_pelapor, kategori, deskripsi, no_whatsapp, latitude, longitude } = req.body;
            const id_laporan = "LP-" + Date.now();
            const foto = req.file ? req.file.filename : null;

            const newLaporan = await Laporan.create({
                id_laporan,
                nama_pelapor,
                kategori,
                deskripsi,
                no_whatsapp,
                latitude,
                longitude,
                foto
            });

            res.status(201).json(newLaporan);
        } catch (dbErr) {
            res.status(500).json({ error: dbErr.message });
        }
    });
};

const getStats = async (req, res) => {
    try {
        const stats = await Laporan.getStats();
        res.json(stats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

module.exports = {
    getAllLaporan,
    getLaporanById,
    createLaporan,
    getStats
};
