import db from "../config/db.js";
import { sendWhatsApp } from "../services/waService.js";

const formatPhone = (phone) => {
  if (phone.startsWith("0")) return "62" + phone.slice(1);
  if (!phone.startsWith("62")) return "62" + phone;
  return phone;
};

export const createReport = async (req, res) => {
  const { deskripsi, kategori, phone } = req.body;

  try {
    const formatted = formatPhone(phone);

    const [result] = await db.execute(
      "INSERT INTO reports (deskripsi, kategori, phone, status) VALUES (?, ?, ?, ?)",
      [deskripsi, kategori, formatted, "dilaporkan"]
    );

    await sendWhatsApp(
      formatted,
      `Laporan berhasil dikirim ✅\nID: ${result.insertId}`
    );

    res.json({ message: "Berhasil kirim laporan & WA" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Error server" });
  }
};