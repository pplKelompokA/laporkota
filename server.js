const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "laporkota",
});

db.connect((err) => {
  if (err) {
    console.log("Database gagal connect:", err);
    return;
  }
  console.log("Database berhasil connect");
});

app.get("/laporan", (req, res) => {
  const { search = "", status = "", kategori = "" } = req.query;

  let sql = `
    SELECT 
      id AS id_laporan,
      judul,
      kategori,
      status AS status_laporan,
      tanggal
    FROM laporan
    WHERE 1=1
  `;

  const values = [];

  if (search) {
    sql += " AND judul LIKE ?";
    values.push(`%${search}%`);
  }

  if (status) {
    sql += " AND status = ?";
    values.push(status);
  }

  if (kategori) {
    sql += " AND kategori = ?";
    values.push(kategori);
  }

  sql += " ORDER BY tanggal DESC";

  db.query(sql, values, (err, results) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Gagal mengambil data laporan" });
    }

    res.json(results);
  });
});

app.patch("/laporan/:id/status", (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const allowedStatus = ["Menunggu", "Valid", "Invalid", "Diproses", "Selesai", "Ditolak"];

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({ message: "Status tidak valid" });
  }

  const sql = "UPDATE laporan SET status = ? WHERE id = ?";

  db.query(sql, [status, id], (err, result) => {
    if (err) {
      console.log(err);
      return res.status(500).json({ message: "Gagal update status laporan" });
    }

    res.json({
      message: "Status laporan berhasil diperbarui",
      id,
      status,
    });
  });
});

app.listen(5000, () => {
  console.log("Server jalan di http://localhost:5000");
});