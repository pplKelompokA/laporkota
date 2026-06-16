const Laporan = require("../models/Laporan");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../config/db");

// Konfigurasi Multer untuk laporan warga
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = "./public/uploads";
        if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});
const upload = multer({ storage }).single("foto");

const getAllLaporan = async (req, res) => {
    try {
        const currentUserId = req.user?.id_user || req.user?.id || null;
        const data = await Laporan.findAll(null, currentUserId);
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
        if (err) return res.status(500).json({ success: false, message: "Upload gagal: " + err.message });
        
        try {
            const { id_kategori, judul_laporan, lokasi_alamat, latitude, longitude } = req.body;
            const id_user = req.user?.id_user || req.user?.id;

            if (!id_user) return res.status(401).json({ success: false, message: "Akses ditolak. Silakan login." });
            
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Foto kerusakan wajib diunggah."
                });
            }

            if (!id_kategori || !judul_laporan || !latitude || !longitude) {
                return res.status(400).json({ success: false, message: "Kategori, judul, dan lokasi GPS wajib diisi." });
            }

            const id_laporan = "LAP-" + Date.now();
            
            // Simpan laporan ke database
            const queryLaporan = `
                INSERT INTO laporan 
                (id_laporan, id_user, user_id, id_kategori, judul_laporan, judul, deskripsi, lokasi_alamat, latitude, longitude, status_laporan, status, tanggal_laporan) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'menunggu', 'menunggu', NOW())
            `;
            const paramsLaporan = [id_laporan, id_user, id_user, id_kategori, judul_laporan, judul_laporan, judul_laporan, lokasi_alamat || "", latitude, longitude];
            await db.query(queryLaporan, paramsLaporan);

            // Simpan history status
            const id_history = "HST-" + Date.now();
            await db.query(
                `INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan) VALUES (?, ?, ?, ?, ?)`,
                [id_history, id_laporan, id_user, "menunggu", "Laporan berhasil dikirim oleh warga."]
            );

            // Simpan foto laporan
            const id_foto = "FOT-" + Date.now();
            await db.query(
                "INSERT INTO foto_laporan (id_foto, id_laporan, id_user, file_path, jenis_foto) VALUES (?, ?, ?, ?, ?)",
                [id_foto, id_laporan, id_user, req.file.filename, "laporan"]
            );

            const newLaporan = {
                id_laporan, id_user, id_kategori, judul_laporan,
                lokasi_alamat: lokasi_alamat || "", latitude, longitude,
                status_laporan: 'menunggu', status: 'menunggu', user_id: id_user,
                judul: judul_laporan, deskripsi: judul_laporan
            };

            try {
                const { io } = require("../server");
                if (io) {
                    io.emit("new_report", newLaporan);
                }
            } catch (e) {
                console.error("Socket emit error:", e);
            }

            return res.status(201).json({ success: true, message: "Laporan berhasil dikirim", data: newLaporan });
        } catch (error) {
            console.error("ERROR createLaporan:", error);
            if (req.file) {
                const filePath = path.join("./public/uploads", req.file.filename);
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            }
            return res.status(500).json({ success: false, message: error.message });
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

const getLaporanHistory = async (req, res) => {
    try {
        const { wa } = req.query;
        if (!wa || !wa.trim()) return res.status(400).json({ error: "Nomor HP wajib diisi." });
        const laporan = await Laporan.findAll({ where: { no_whatsapp: wa } });
        if (!laporan.length) return res.status(404).json({ message: "Riwayat laporan tidak ditemukan." });
        res.json(laporan);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateDeskripsi = async (req, res) => {
    try {
        const { id } = req.params;
        const { judul_laporan, judul, deskripsi } = req.body;

        const id_user = req.user?.id_user || req.user?.id;
        const user_role = req.user?.role;

        console.log("UPDATE USER:", req.user);

        if (
            user_role !== "ROLE-01" &&
            user_role !== "masyarakat"
        ) {
            return res.status(403).json({
                success: false,
                message: "Akses ditolak. Hanya warga yang dapat mengedit laporan."
            });
        }

        const final_judul = judul || judul_laporan;

        if (!deskripsi || !deskripsi.trim()) {
            return res.status(400).json({
                success: false,
                message: "Deskripsi laporan tidak boleh kosong."
            });
        }

        const laporan = await Laporan.findById(id);

        if (!laporan) {
            return res.status(404).json({
                success: false,
                message: "Laporan tidak ditemukan."
            });
        }

        if (laporan.id_user !== id_user) {
            return res.status(403).json({
                success: false,
                message: "Akses ditolak. Anda bukan pemilik laporan ini."
            });
        }

        const statusLower = (laporan.status_laporan || "").toLowerCase();

        if (
            statusLower !== "menunggu" &&
            statusLower !== "belum diverifikasi"
        ) {
            return res.status(403).json({
                success: false,
                message: "Laporan tidak dapat diedit karena sudah diverifikasi."
            });
        }

        await Laporan.updateLaporanWarga(
            id,
            final_judul || laporan.judul_laporan,
            deskripsi
        );

        res.json({
            success: true,
            message: "Laporan berhasil diperbarui."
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

        const id_user = req.user?.id_user || req.user?.id;
        const user_role = req.user?.role;

        console.log("CANCEL USER:", req.user);

        if (
            user_role !== "ROLE-01" &&
            user_role !== "masyarakat"
        ) {
            return res.status(403).json({
                success: false,
                message: "Akses ditolak. Hanya warga yang dapat membatalkan laporan."
            });
        }

        const laporan = await Laporan.findById(id);

        if (!laporan) {
            return res.status(404).json({
                success: false,
                message: "Laporan tidak ditemukan."
            });
        }

        if (laporan.id_user !== id_user) {
            return res.status(403).json({
                success: false,
                message: "Akses ditolak. Anda bukan pemilik laporan ini."
            });
        }

        const statusLower = (laporan.status_laporan || "").toLowerCase();

        if (
            statusLower !== "menunggu" &&
            statusLower !== "belum diverifikasi"
        ) {
            return res.status(400).json({
                success: false,
                message: `Laporan tidak bisa dibatalkan, status: '${laporan.status_laporan}'.`
            });
        }

        const alasanFinal =
            alasan || "Fasilitas sudah diperbaiki mandiri";

        await Laporan.cancelLaporan(id, alasanFinal);

        const id_history = "HST-" + Date.now();

        await db.query(
            `INSERT INTO status_history
            (id_history, id_laporan, id_user, status, keterangan)
            VALUES (?, ?, ?, ?, ?)`,
            [
                id_history,
                id,
                id_user,
                "dibatalkan",
                `Laporan dibatalkan oleh warga. Alasan: ${alasanFinal}`
            ]
        );

        res.json({
            success: true,
            message: "Laporan berhasil dibatalkan.",
            data: {
                id_laporan: id,
                status: "Dibatalkan",
                status_laporan: "dibatalkan",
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
        if (!req.user?.id) return res.status(401).json({ success: false, message: "Akses ditolak." });
        const laporan = await Laporan.findAll({ where: { id_user: req.user.id } });
        res.json({ success: true, data: laporan });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const uploadBuktiFoto = (req, res) => {
    const uploadBukti = require("../middleware/upload").single("foto_bukti");
    uploadBukti(req, res, async (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });
        try {
            const { id } = req.params;
            const id_user = req.user?.id;
            const { catatan } = req.body;

            if (!id_user) return res.status(401).json({ success: false, message: "Akses ditolak. Silakan login." });
            if (!req.file) return res.status(400).json({ success: false, message: "File foto bukti wajib di-upload." });

            const filePath = `/uploads/bukti/${req.file.filename}`;
            const id_foto = "FOT-" + Date.now();

            await Laporan.saveFotoBukti(id_foto, id, id_user, filePath, catatan);

            const id_history = "HST-" + Date.now();
            await db.query(
                `INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan) VALUES (?, ?, ?, ?, ?)`,
                [id_history, id, id_user, "selesai", catatan || "Laporan telah diselesaikan oleh petugas."]
            );

            await Laporan.updateStatusLaporan(id, "selesai");

            res.json({
                success: true,
                message: "Bukti perbaikan berhasil diunggah!",
                data: { file_path: filePath }
            });
        } catch (error) {
            console.error("Error uploadBuktiFoto:", error);
            res.status(500).json({ success: false, message: error.message });
        }
    });
};

const ambilTugas = async (req, res) => {
    try {
        const { id } = req.params;
        const { id_user } = req.body;

        const idPenugasan = "PGS-" + Date.now();
        await Laporan.ambilTugasTransaction(id, id_user || req.user?.id, idPenugasan);

        res.json({
            success: true,
            message: "Tugas berhasil diambil!",
            data: { id_laporan: id, id_petugas: id_user || req.user?.id, status: "proses" }
        });
    } catch (err) {
        console.error("Error ambilTugas:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

const updateStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const status_laporan = (req.body.status_laporan || req.body.status || "").toLowerCase().trim();

        if (!status_laporan) {
            return res.status(400).json({ success: false, message: "Status laporan wajib diisi." });
        }

        const allowedStatus = ["menunggu", "valid", "invalid", "diproses", "selesai"];
        if (!allowedStatus.includes(status_laporan)) {
            return res.status(400).json({ success: false, message: `Status tidak valid. Status harus salah satu dari: ${allowedStatus.join(", ")}` });
        }

        const alasan = req.body.alasan_penolakan || req.body.alasan_pembatalan || req.body.alasan || null;

        // Update status di database
        if (status_laporan === "invalid" && alasan) {
            await db.query(
                "UPDATE laporan SET status_laporan = ?, status = ?, alasan_pembatalan = ?, updated_at = NOW() WHERE id_laporan = ?",
                [status_laporan, status_laporan, alasan, id]
            );
        } else {
            await db.query(
                "UPDATE laporan SET status_laporan = ?, status = ?, updated_at = NOW() WHERE id_laporan = ?",
                [status_laporan, status_laporan, id]
            );
        }

        // Simpan history status
        const id_history = "HST-" + Date.now();
        const id_user = req.user?.id || 'USR-ADMIN-001';
        const keterangan = alasan 
            ? `Status laporan diperbarui menjadi ${status_laporan}. Alasan: ${alasan}`
            : `Status laporan diperbarui menjadi ${status_laporan}.`;

        await db.query(
            `INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan) VALUES (?, ?, ?, ?, ?)`,
            [id_history, id, id_user, status_laporan, keterangan]
        );

        res.json({
            success: true,
            message: "Status laporan berhasil diperbarui!",
            data: { id_laporan: id, status: status_laporan, alasan_pembatalan: alasan }
        });
    } catch (err) {
        console.error("Error updateStatus:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

const getPetugasRiwayat = async (req, res) => {
    try {
        const { id_user } = req.params;
        const query = `
            SELECT l.*, k.nama_kategori, p.tanggal_claim, p.status_penugasan
            FROM laporan l
            INNER JOIN penugasan p ON l.id_laporan = p.id_laporan
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE p.id_user = ? AND l.status_laporan = 'selesai'
        `;
        const [rows] = await db.query(query, [id_user]);
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error("Error getPetugasRiwayat:", err);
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
    uploadBuktiFoto,
    ambilTugas,
    updateStatus,
    getPetugasRiwayat
};
