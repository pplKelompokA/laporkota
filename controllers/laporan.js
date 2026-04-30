// 1. Import io dan Model Notification di paling atas
const { io } = require('../server'); 
const Notification = require('../models/Notification');
const db = require('../config/db'); // Sesuaikan koneksi DB kamu

const tambahLaporan = async (req, res) => {
    try {
        const { judul_laporan, isi_laporan } = req.body;
        // ... (Logika simpan ke tabel laporan di MySQL kamu) ...
        
        // Misalkan id_laporan didapat dari hasil insert
        const id_laporan = result.insertId; 

        // 2. JALANKAN LOGIKA NOTIFIKASI
        // Simpan ke database untuk semua admin/petugas
        const created = await Notification.createForRoles(
            'Laporan Baru Masuk',
            `Laporan "${judul_laporan}" telah disubmit.`,
            'laporan_baru',
            id_laporan
        );

        // 3. EMIT REAL-TIME via Socket.io
        for (const notif of created) {
            io.to(`user_${notif.id_user}`).emit('new_notification', {
                id_notifikasi: notif.id_notifikasi || null,
                judul_notifikasi: 'Laporan Baru Masuk',
                pesan: `Laporan "${judul_laporan}" menunggu verifikasi.`,
                jenis_notifikasi: 'laporan_baru',
                status_baca: false,
                created_at: new Date().toISOString(),
            });
        }
        

        res.json({ success: true, message: "Laporan berhasil dikirim!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Internal Server Error" });
    }
};