const Laporan = require("../models/Laporan");
const User = require("../models/User");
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

const validateLaporanInput = (data) => {
    const errors = {};

    if (!data.kategori || data.kategori.trim() === "") {
        errors.kategori = "Kategori laporan wajib diisi.";
    }
    if (!data.deskripsi || data.deskripsi.trim() === "") {
        errors.deskripsi = "Deskripsi keluhan wajib diisi.";
    }
    if (!data.no_whatsapp || data.no_whatsapp.trim() === "") {
        errors.no_whatsapp = "Nomor WhatsApp wajib diisi.";
    }
    if (!data.latitude || !data.longitude) {
        errors.lokasi = "Lokasi GPS wajib diisi.";
    }

    return errors;
};

const createLaporan = (req, res) => {
    console.log("🔵 Request received at createLaporan");
    console.log("REQ PARAMS:", req.params);

    upload(req, res, async (err) => {
        if (err) {
            console.error("❌ Multer error:", err);
            return res.status(500).json({ 
                success: false,
                message: "File upload gagal: " + err.message,
                fullError: err 
            });
        }

        console.log("REQ BODY:", req.body);
        console.log("REQ FILE:", req.file);

        try {
            const { kategori, deskripsi, no_whatsapp, latitude, longitude } = req.body;
            const nama_pelapor = req.user.nama || req.user.username || "Anonim"; // Ambil dari token
            const foto = req.file ? req.file.filename : null;

            // Validasi foto upload
            if (!req.file) {
                console.warn("⚠️ File foto tidak di-upload");
                return res.status(400).json({ 
                    success: false,
                    message: "File foto wajib di-upload" 
                });
            }

            // Validasi input
            const errors = validateLaporanInput({ kategori, deskripsi, no_whatsapp, latitude, longitude });
            if (Object.keys(errors).length > 0) {
                console.warn("❌ Validation errors:", errors);
                return res.status(400).json({ 
                    success: false,
                    message: "Validasi gagal",
                    errors 
                });
            }

            const id_laporan = "LP-" + Date.now();
            console.log("✅ Generated ID Laporan:", id_laporan);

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

            console.log("✅ Laporan created successfully:", newLaporan);
            return res.status(201).json({
                success: true,
                message: "Laporan berhasil dikirim",
                data: newLaporan
            });
        } catch (error) {
            console.error("ERROR ASLI:", error);

            return res.status(500).json({
                success: false,
                message: error.message,
                fullError: error
            });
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

const uploadBuktiFoto = async (req, res) => {
  const { id } = req.params;
  const { id_user } = req.body;
const getLaporanHistory = async (req, res) => {
    try {
        const { wa } = req.query;

        if (!wa || wa.trim() === "") {
            return res.status(400).json({ error: "Nomor WhatsApp wajib diisi." });
        }

        const laporan = await Laporan.findAll({ where: { no_whatsapp: wa } });

        if (laporan.length === 0) {
            return res.status(404).json({ message: "Riwayat laporan tidak ditemukan." });
        }

        res.json(laporan);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateDeskripsi = async (req, res) => {
    try {
        const { id } = req.params;
        const { deskripsi } = req.body;

        if (!deskripsi || deskripsi.trim() === "") {
            return res.status(400).json({ 
                success: false, 
                message: "Deskripsi tidak boleh kosong." 
            });
        }

        // Cari laporan berdasarkan ID
        const laporan = await Laporan.findById(id);
        if (!laporan) {
            return res.status(404).json({ 
                success: false, 
                message: "Laporan tidak ditemukan." 
            });
        }

        // Cek status laporan (case insensitive, support 'menunggu', 'belum_diverifikasi', 'belum diverifikasi')
        const statusLower = laporan.status ? laporan.status.toLowerCase().replace(/_/g, ' ') : '';
        const allowedStatuses = ['menunggu', 'belum diverifikasi'];
        if (!allowedStatuses.includes(statusLower)) {
            return res.status(403).json({ 
                success: false, 
                message: "Laporan tidak dapat diedit karena sudah diverifikasi." 
            });
        }

        // Update deskripsi
        await Laporan.updateDeskripsi(id, deskripsi);

        res.json({
            success: true,
            message: "Deskripsi laporan berhasil diperbarui."
        });
    } catch (err) {
        res.status(500).json({ 
            success: false, 
            message: err.message 
        });
    }
};

const cancelLaporan = async (req, res) => {
    try {
        const { id } = req.params;
        const { alasan } = req.body;

        // Cari laporan berdasarkan ID
        const laporan = await Laporan.findById(id);
        if (!laporan) {
            return res.status(404).json({ 
                success: false, 
                message: "Laporan tidak ditemukan." 
            });
        }

        // Validasi status laporan sebelum dibatalkan (case insensitive, support 'menunggu', 'belum_diverifikasi', 'belum diverifikasi')
        const statusLower = laporan.status ? laporan.status.toLowerCase().replace(/_/g, ' ') : '';
        const allowedStatuses = ['menunggu', 'belum diverifikasi', 'menunggu verifikasi'];
        if (!allowedStatuses.includes(statusLower)) {
            return res.status(400).json({ 
                success: false, 
                message: `Laporan tidak bisa dibatalkan karena statusnya sudah '${laporan.status}'.` 
            });
        }

        const alasanFinal = alasan || "Fasilitas sudah diperbaiki mandiri";

        // Update status di DB
        await Laporan.cancelLaporan(id, alasanFinal);

        res.json({
            success: true,
            message: "Laporan berhasil dibatalkan.",
            data: {
                id_laporan: id,
                status: "dibatalkan",
                alasan_pembatalan: alasanFinal
            }
        });
    } catch (err) {
        res.status(500).json({ 
            success: false, 
            message: err.message 
        });
    }
};

const getLaporanku = async (req, res) => {
    try {
        if (!req.user || !req.user.id) {
            console.log("getLaporanku: No user in req.user");
            return res.status(401).json({ success: false, message: "Akses ditolak. Silakan login terlebih dahulu." });
        }

        console.log("=== getLaporanku DEBUG ===");
        console.log("req.user from JWT:", req.user);

        const user = await User.findById(req.user.id);
        if (!user) {
            console.log("getLaporanku: User not found in DB for ID", req.user.id);
            return res.status(404).json({ success: false, message: "User tidak ditemukan." });
        }

        console.log("User retrieved from DB:", user);
        console.log("Filtering reports for no_whatsapp:", user.nomor_whatsapp, "or nama_pelapor:", user.nama);

        const allLaporan = await Laporan.findAll({ 
            where: { 
                no_whatsapp: user.nomor_whatsapp, 
                nama_pelapor: user.nama 
            } 
        });

        // Filter ketat agar HANYA menampilkan laporan milik user login (nama_pelapor harus sama dengan user.nama)
        // Ini mencegah menampilkan laporan milik warga lain yang kebetulan memiliki no_whatsapp sama (karena testing data)
        const filteredLaporan = allLaporan.filter(l => 
            l.nama_pelapor && l.nama_pelapor.toLowerCase() === user.nama.toLowerCase()
        );

        console.log("Laporan count fetched (raw):", allLaporan.length, " (filtered):", filteredLaporan.length);
        console.log("==========================");

        res.json({
            success: true,
            data: filteredLaporan
        });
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
    getLaporanku
};
