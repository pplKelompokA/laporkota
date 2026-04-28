import db from "../config/db.js";
import { sendWhatsApp } from "../services/waService.js";
import crypto from "crypto";

const formatPhone = (phone) => {
  if (phone.startsWith("0")) return "62" + phone.slice(1);
  if (!phone.startsWith("62")) return "62" + phone;
  return phone;
};

export const createReport = async (req, res) => {
  const { deskripsi, kategori, phone } = req.body;

  try {
    const formattedPhone = formatPhone(phone);
    
    const [roles] = await db.execute("SELECT id_role FROM roles WHERE nama_role = 'Warga'");
    let id_role = roles.length > 0 ? roles[0].id_role : null;
    if (!id_role) {
      id_role = crypto.randomUUID();
      await db.execute("INSERT INTO roles (id_role, nama_role) VALUES (?, ?)", [id_role, 'Warga']);
    }

    const [users] = await db.execute("SELECT id_user FROM users WHERE no_hp = ?", [formattedPhone]);
    let id_user = users.length > 0 ? users[0].id_user : null;
    if (!id_user) {
      id_user = crypto.randomUUID();
      await db.execute(
        "INSERT INTO users (id_user, id_role, nama, no_hp, status_akun) VALUES (?, ?, ?, ?, ?)", 
        [id_user, id_role, 'Warga ' + formattedPhone, formattedPhone, 'Aktif']
      );
    }

    const [categories] = await db.execute("SELECT id_kategori FROM kategori WHERE nama_kategori = ?", [kategori]);
    let id_kategori = categories.length > 0 ? categories[0].id_kategori : null;
    if (!id_kategori) {
      id_kategori = crypto.randomUUID();
      await db.execute(
        "INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori) VALUES (?, ?, ?)",
        [id_kategori, kategori, kategori]
      );
    }

    const id_laporan = crypto.randomUUID();
    const judul_laporan = deskripsi.substring(0, 150); // limit to 150 chars
    
    await db.execute(
      "INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, status_laporan) VALUES (?, ?, ?, ?, ?)",
      [id_laporan, id_user, id_kategori, judul_laporan, "Dilaporkan"]
    );

    try {
      await sendWhatsApp(
        formattedPhone,
        `Laporan berhasil dikirim ✅\nID: ${id_laporan}`
      );
    } catch (waError) {
      console.log("Failed to send WA (probably missing/invalid Fonnte token), but report saved:", waError.message);
    }

    res.json({ message: "Berhasil kirim laporan", id_laporan });
  } catch (err) {
    console.error("Database Error:", err);
    res.status(500).json({ message: "Error server" });
  }
};

// laporkota/controllers/ReportController.js

export const getPublicReports = async (req, res) => {
  const { lat, lng } = req.query; 

  try {
    let query = "";
    let params = [];

    // Jika user mengizinkan akses lokasi
    if (lat && lng) {
      query = `
        SELECT 
          l.id_laporan, l.judul_laporan, l.lokasi_alamat, l.status_laporan, l.created_at,
          k.nama_kategori, 
          -- PRIVACY PROTECTED: Menyamarkan nomor HP pelapor (Contoh: 6281****90)
          CONCAT(LEFT(u.no_hp, 4), '****', RIGHT(u.no_hp, 2)) AS pelapor,
          (6371 * acos(cos(radians(?)) * cos(radians(l.latitude)) * cos(radians(l.longitude) - radians(?)) + sin(radians(?)) * sin(radians(l.latitude)))) AS jarak_km
        FROM laporan l
        LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
        LEFT JOIN users u ON l.id_user = u.id_user
        HAVING jarak_km < 15
        ORDER BY jarak_km ASC
      `;
      params = [lat, lng, lat];
    } else {
      // Jika user menolak akses lokasi
      query = `
        SELECT 
          l.id_laporan, l.judul_laporan, l.lokasi_alamat, l.status_laporan, l.created_at,
          k.nama_kategori, 
          -- PRIVACY PROTECTED: Menyamarkan nomor HP pelapor
          CONCAT(LEFT(u.no_hp, 4), '****', RIGHT(u.no_hp, 2)) AS pelapor
        FROM laporan l
        LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
        LEFT JOIN users u ON l.id_user = u.id_user
        ORDER BY l.created_at DESC
      `;
    }
    
    const [laporan] = await db.execute(query, params);
    res.status(200).json(laporan);
  } catch (err) {
    console.error("Database Error:", err);
    res.status(500).json({ message: "Terjadi kesalahan server" });
  }
};