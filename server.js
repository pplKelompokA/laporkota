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

const petugasRoutes = require("./routes/petugasRoutes");
app.use("/petugas", petugasRoutes);

const assignRoutes = require("./routes/assignRoutes");
app.use("/laporan", assignRoutes);

db.connect((err) => {
    if (err) { console.log("Database gagal connect:", err); return; }
    console.log("Database berhasil connect");
});

// GET semua laporan
app.get("/laporan", (req, res) => {
    const { search = "", status = "", kategori = "" } = req.query;
    let sql = `SELECT id AS id_laporan, judul, kategori, status AS status_laporan, tanggal FROM laporan WHERE 1=1`;
    const values = [];

    if (search) { sql += " AND judul LIKE ?"; values.push(`%${search}%`); }
    if (status && status !== "semua") { sql += " AND status = ?"; values.push(status); }
    if (kategori && kategori !== "semua") { sql += " AND kategori = ?"; values.push(kategori); }

    sql += " ORDER BY tanggal DESC";

    db.query(sql, values, (err, results) => {
        if (err) return res.status(500).json({ message: "Gagal mengambil data laporan" });
        res.json(results);
    });
});

// PATCH update status
app.patch("/laporan/:id/status", (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const allowedStatus = ["Menunggu", "Valid", "Invalid", "Diproses", "Selesai", "Ditolak"];

    if (!allowedStatus.includes(status)) {
        return res.status(400).json({ message: "Status tidak valid" });
    }

    db.query("UPDATE laporan SET status = ? WHERE id = ?", [status, id], (err, result) => {
        if (err) return res.status(500).json({ message: "Gagal update status laporan" });
        if (result.affectedRows === 0) return res.status(404).json({ message: "Laporan tidak ditemukan" });
        res.json({ message: "Status laporan berhasil diperbarui", id, status });
    });
});

// GET options dropdown
app.get("/laporan/options/status", (req, res) => {
    db.query("SELECT DISTINCT status FROM laporan ORDER BY status", (err, results) => {
        if (err) return res.status(500).json({ message: "Gagal mengambil status" });
        res.json({ data: results.map(r => r.status) });
    });
});

app.get("/laporan/options/kategori", (req, res) => {
    db.query("SELECT DISTINCT kategori FROM laporan ORDER BY kategori", (err, results) => {
        if (err) return res.status(500).json({ message: "Gagal mengambil kategori" });
        res.json({ data: results.map(r => r.kategori) });
    });
});

app.listen(5000, () => { console.log("Server jalan di http://localhost:5000"); });