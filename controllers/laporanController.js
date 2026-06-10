const Laporan = require("../models/Laporan");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const db = require("../database/database");

// Konfigurasi Multer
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
        if (err) return res.status(500).json({ success: false, message: "Upload gagal: " + err.message });
        
        const connection = await db.getConnection();
        try {
            const { id_kategori, judul_laporan, lokasi_alamat, latitude, longitude } = req.body;
            const id_user = req.user?.id;

            if (!id_user) return res.status(401).json({ success: false, message: "Akses ditolak. Silakan login." });
            
            // 1. Tambahkan validasi bahwa file foto wajib ada pada request.
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: "Foto kerusakan wajib diunggah."
                });
            }

            if (!id_kategori || !judul_laporan || !latitude || !longitude) {
                return res.status(400).json({ success: false, message: "Kategori, judul, dan lokasi GPS wajib diisi." });
            }

            await connection.beginTransaction();

            const id_laporan = "LAP-" + Date.now();
            
            // Simpan laporan ke database
            const queryLaporan = `
                INSERT INTO laporan 
                (id_laporan, id_user, user_id, id_kategori, judul_laporan, judul, deskripsi, lokasi_alamat, latitude, longitude, status_laporan, status) 
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'menunggu', 'menunggu')
            `;
            const paramsLaporan = [id_laporan, id_user, id_user, id_kategori, judul_laporan, judul_laporan, judul_laporan, lokasi_alamat || "", latitude, longitude];
            await connection.query(queryLaporan, paramsLaporan);

            // Simpan history status
            const id_history = "HST-" + Date.now();
            await connection.query(
                `INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan) VALUES (?, ?, ?, ?, ?)`,
                [id_history, id_laporan, id_user, "menunggu", "Laporan berhasil dikirim oleh warga."]
            );

            // Simpan foto laporan
            const id_foto = "FOT-" + Date.now();
            await connection.query(
                "INSERT INTO foto_laporan (id_foto, id_laporan, id_user, file_path, jenis_foto) VALUES (?, ?, ?, ?, ?)",
                [id_foto, id_laporan, id_user, req.file.filename, "laporan"]
            );

            await connection.commit();

            const newLaporan = {
                id_laporan, id_user, id_kategori, judul_laporan,
                lokasi_alamat: lokasi_alamat || "", latitude, longitude,
                status_laporan: 'menunggu', status: 'menunggu', user_id: id_user,
                judul: judul_laporan, deskripsi: judul_laporan
            };

            return res.status(201).json({ success: true, message: "Laporan berhasil dikirim", data: newLaporan });
        } catch (error) {
            await connection.rollback();
            console.error("ERROR createLaporan:", error);
            // Hapus file foto dari disk jika transaksi database gagal
            if (req.file) {
                const filePath = path.join("./public/uploads", req.file.filename);
                if (fs.existsSync(filePath)) {
                    fs.unlinkSync(filePath);
                }
            }
            return res.status(500).json({ success: false, message: error.message });
        } finally {
            connection.release();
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

const getLaporanHistory = async (req, res) => {
    try {
        const { wa } = req.query;
        if (!wa || !wa.trim()) return res.status(400).json({ error: "Nomor HP wajib diisi." });
        const laporan = await Laporan.findAll({ where: { no_whatsapp: wa } });
        if (!laporan.length) return res.status(404).json({ message: "Riwayat laporan tidak ditemukan." });
        res.json({ success: true, data: laporan });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

const updateDeskripsi = async (req, res) => {
    try {
        const { id } = req.params;
        const { judul_laporan, judul, deskripsi } = req.body;
        const id_user = req.user?.id;
        const user_role = req.user?.role;

        // 8. Admin/Petugas tidak boleh menggunakan endpoint edit ini
        if (user_role !== 'ROLE-01') {
            return res.status(403).json({ success: false, message: "Akses ditolak. Hanya warga yang dapat mengedit laporan." });
        }

        const final_judul = judul || judul_laporan;
        if (!final_judul || !final_judul.trim())
            return res.status(400).json({ success: false, message: "Judul laporan tidak boleh kosong." });
        if (!deskripsi || !deskripsi.trim())
            return res.status(400).json({ success: false, message: "Deskripsi laporan tidak boleh kosong." });

        const laporan = await Laporan.findById(id);
        if (!laporan) return res.status(404).json({ success: false, message: "Laporan tidak ditemukan." });

        // 2. Endpoint ini hanya boleh diakses oleh warga pemilik laporan.
        if (laporan.id_user !== id_user) {
            return res.status(403).json({ success: false, message: "Akses ditolak. Anda bukan pemilik laporan ini." });
        }

        // 3. Validasi status laporan. Laporan hanya bisa diedit jika status masih “Belum Diverifikasi” atau “menunggu”.
        const statusLower = (laporan.status_laporan || '').toLowerCase();
        if (statusLower !== 'menunggu' && statusLower !== 'belum diverifikasi')
            return res.status(403).json({ success: false, message: "Laporan tidak dapat diedit karena sudah diverifikasi." });

        // 4. Field yang boleh diedit hanya teks laporan, seperti judul dan deskripsi.
        await Laporan.updateLaporanWarga(id, final_judul, deskripsi);
        res.json({ success: true, message: "Laporan berhasil diperbarui." });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
};

const cancelLaporan = async (req, res) => {
    try {
        const { id } = req.params;
        const { alasan } = req.body;
        const id_user = req.user?.id;
        const user_role = req.user?.role;

        // 8. Admin tidak boleh menggunakan endpoint cancel laporan warga
        if (user_role !== 'ROLE-01') {
            return res.status(403).json({ success: false, message: "Akses ditolak. Hanya warga yang dapat membatalkan laporan." });
        }

        const laporan = await Laporan.findById(id);
        if (!laporan) return res.status(404).json({ success: false, message: "Laporan tidak ditemukan." });

        // 6. Endpoint batal hanya boleh diakses oleh warga pemilik laporan.
        if (laporan.id_user !== id_user) {
            return res.status(403).json({ success: false, message: "Akses ditolak. Anda bukan pemilik laporan ini." });
        }

        // 7. Status hanya bisa diubah menjadi “Dibatalkan” jika laporan masih “Belum Diverifikasi” atau “menunggu”.
        const statusLower = (laporan.status_laporan || '').toLowerCase();
        if (statusLower !== 'menunggu' && statusLower !== 'belum diverifikasi')
            return res.status(400).json({ success: false, message: `Laporan tidak bisa dibatalkan, status: '${laporan.status_laporan}'.` });

        const alasanFinal = alasan || "Fasilitas sudah diperbaiki mandiri";
        await Laporan.cancelLaporan(id, alasanFinal);
        
        // Buat record history
        const id_history = "HST-" + Date.now();
        await db.query(
            `INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan) VALUES (?, ?, ?, ?, ?)`,
            [id_history, id, id_user, "dibatalkan", `Laporan dibatalkan oleh warga. Alasan: ${alasanFinal}`]
        );

        res.json({ 
            success: true, 
            message: "Laporan berhasil dibatalkan.", 
            data: { id_laporan: id, status: "Dibatalkan", status_laporan: "dibatalkan", alasan_pembatalan: alasanFinal } 
        });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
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
    const upload = require("../middleware/upload").single("foto_bukti");
    upload(req, res, async (err) => {
        if (err) return res.status(400).json({ success: false, message: err.message });
        try {
            const { id } = req.params;
            const id_user = req.user?.id;
            const { catatan } = req.body;

            if (!id_user) return res.status(401).json({ success: false, message: "Akses ditolak. Silakan login." });
            if (!req.file) return res.status(400).json({ success: false, message: "File foto bukti wajib di-upload." });

            const filePath = `/uploads/bukti/${req.file.filename}`;
            const id_foto = "FOT-" + Date.now();

            const { saveFotoBukti, updateStatusLaporan } = require("../models/laporanModel");
            await saveFotoBukti(id_foto, id, id_user, filePath, catatan);

            const id_history = "HST-" + Date.now();
            await db.query(
                `INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan) VALUES (?, ?, ?, ?, ?)`,
                [id_history, id, id_user, "selesai", catatan || "Laporan telah diselesaikan oleh petugas."]
            );

            await updateStatusLaporan(id, "selesai");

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

module.exports = { getAllLaporan, getLaporanById, createLaporan, getStats, getLaporanHistory, updateDeskripsi, cancelLaporan, getLaporanku, uploadBuktiFoto };
