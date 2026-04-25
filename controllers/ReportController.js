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
    
    // 1. Ensure Role "Warga" exists
    const [roles] = await db.execute("SELECT id_role FROM roles WHERE nama_role = 'Warga'");
    let id_role = roles.length > 0 ? roles[0].id_role : null;
    if (!id_role) {
      id_role = crypto.randomUUID();
      await db.execute("INSERT INTO roles (id_role, nama_role) VALUES (?, ?)", [id_role, 'Warga']);
    }

    // 2. Ensure User exists with this phone
    const [users] = await db.execute("SELECT id_user FROM users WHERE no_hp = ?", [formattedPhone]);
    let id_user = users.length > 0 ? users[0].id_user : null;
    if (!id_user) {
      id_user = crypto.randomUUID();
      await db.execute(
        "INSERT INTO users (id_user, id_role, nama, no_hp, status_akun) VALUES (?, ?, ?, ?, ?)", 
        [id_user, id_role, 'Warga ' + formattedPhone, formattedPhone, 'Aktif']
      );
    }

    // 3. Ensure Category exists
    const [categories] = await db.execute("SELECT id_kategori FROM kategori WHERE nama_kategori = ?", [kategori]);
    let id_kategori = categories.length > 0 ? categories[0].id_kategori : null;
    if (!id_kategori) {
      id_kategori = crypto.randomUUID();
      await db.execute(
        "INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori) VALUES (?, ?, ?)",
        [id_kategori, kategori, kategori]
      );
    }

    // 4. Insert Report
    const id_laporan = crypto.randomUUID();
    const judul_laporan = deskripsi.substring(0, 150); // limit to 150 chars
    
    await db.execute(
      "INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, status_laporan) VALUES (?, ?, ?, ?, ?)",
      [id_laporan, id_user, id_kategori, judul_laporan, "Dilaporkan"]
    );

    // 5. Send WA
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

// ... (kode createReport sebelumnya tetap ada) ...

export const getPublicReports = async (req, res) => {
  try {
    // Mengambil data laporan publik, diurutkan dari yang terbaru
    // Kita melakukan JOIN untuk mendapatkan nama kategori dan nama pelapor (disamarkan untuk privasi jika perlu)
    const [laporan] = await db.execute(`
      SELECT 
        l.id_laporan, 
        l.judul_laporan, 
        l.lokasi_alamat, 
        l.status_laporan, 
        l.created_at,
        k.nama_kategori, 
        u.nama AS pelapor
      FROM laporan l
      LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
      LEFT JOIN users u ON l.id_user = u.id_user
      ORDER BY l.created_at DESC
    `);
    
    res.status(200).json(laporan);
  } catch (err) {
    console.error("Database Error (GET Laporan):", err);
    res.status(500).json({ message: "Terjadi kesalahan pada server" });
  }
};