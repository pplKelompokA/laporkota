// routes/exportRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const { buildExcelWorkbook } = require("../services/excelService");
const { buildPDFDocument } = require("../services/pdfService");

// ── Helper: bangun query MySQL sesuai filter ─────────────────────────────────
function buildQuery(filters) {
  const conditions = [];
  const params = [];

  if (filters.dateFrom) {
    conditions.push("DATE(l.tanggal_laporan) >= ?");
    params.push(filters.dateFrom.trim());
  }
  if (filters.dateTo) {
    conditions.push("DATE(l.tanggal_laporan) <= ?");
    params.push(filters.dateTo.trim());
  }
  if (filters.status && filters.status !== "semua" && filters.status !== "null" && filters.status !== "undefined") {
    conditions.push("l.status_laporan = ?");
    params.push(filters.status.toLowerCase().trim());
  }
  if (filters.kategori && filters.kategori !== "semua" && filters.kategori !== "null" && filters.kategori !== "undefined") {
    conditions.push("k.nama_kategori = ?");
    params.push(filters.kategori.trim());
  }
  if (filters.lokasi && filters.lokasi !== "null" && filters.lokasi !== "undefined") {
    conditions.push("l.lokasi_alamat LIKE ?");
    params.push(`%${filters.lokasi.trim()}%`);
  }
  if (filters.keyword && filters.keyword !== "null" && filters.keyword !== "undefined") {
    conditions.push("(l.judul_laporan LIKE ? OR l.deskripsi LIKE ?)");
    params.push(`%${filters.keyword.trim()}%`, `%${filters.keyword.trim()}%`);
  }

  const WHERE = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const querySql = `
    SELECT
      l.id_laporan AS id,
      l.judul_laporan AS judul,
      l.deskripsi AS deskripsi,
      k.nama_kategori AS kategori,
      l.status_laporan AS status,
      u.nama AS nama_pelapor,
      u.no_hp AS wa_pelapor,
      l.lokasi_alamat AS lokasi,
      p.nama AS nama_petugas,
      l.tanggal_laporan AS tanggal_dibuat,
      l.updated_at AS tanggal_update
    FROM laporan l
    LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
    LEFT JOIN users u ON l.id_user = u.id_user
    LEFT JOIN petugas p ON l.id_petugas = p.id_petugas
    ${WHERE}
    ORDER BY l.tanggal_laporan DESC
  `;

  return { querySql, params };
}

// ── Helper: hitung statistik dari baris hasil query ─────────────────────────
function calcStats(rows) {
  const total = rows.length;
  const menunggu = rows.filter((r) => r.status?.toLowerCase() === "menunggu").length;
  const valid = rows.filter((r) => r.status?.toLowerCase() === "valid").length;
  const invalid = rows.filter((r) => r.status?.toLowerCase() === "invalid").length;
  const diproses = rows.filter((r) => r.status?.toLowerCase() === "diproses").length;
  const selesai = rows.filter((r) => r.status?.toLowerCase() === "selesai").length;
  const completionRate = total > 0 ? Math.round((selesai / total) * 100) : 0;

  return { total, menunggu, valid, invalid, diproses, selesai, completionRate };
}

// ── Middleware: parse filter dari query string ───────────────────────────────
function parseFilters(req) {
  return {
    dateFrom: req.query.startDate || req.query.dateFrom || null,
    dateTo: req.query.endDate || req.query.dateTo || null,
    status: req.query.status || null,
    kategori: req.query.kategori || null,
    lokasi: req.query.lokasi || null,
    keyword: req.query.keyword || null,
  };
}

// ── Controller Handler: Excel Export ──────────────────────────────────────────
const handleExcelExport = async (req, res) => {
  console.log("============== [DEBUG EXPORT EXCEL] ==============");
  console.log("Query Params:", req.query);
  try {
    const filters = parseFilters(req);
    const { querySql, params } = buildQuery(filters);

    console.log("SQL Query:", querySql);
    console.log("SQL Params:", params);

    const [rows] = await db.query(querySql, params);
    console.log("SQL Rows Found:", rows.length);

    const stats = calcStats(rows);
    console.log("Calculated Stats:", stats);

    const workbook = await buildExcelWorkbook(stats, rows, filters);

    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const filename = `laporkota_laporan_${timestamp}.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    await workbook.xlsx.write(res);
    res.end();
    console.log("Excel Export Successful ✅");
    console.log("==================================================");
  } catch (err) {
    console.error("[EXPORT EXCEL] Error:", err);
    res.status(500).json({ message: "Gagal mengekspor Excel", error: err.message });
  }
};

// ── Controller Handler: PDF Export ────────────────────────────────────────────
const handlePDFExport = async (req, res) => {
  console.log("============== [DEBUG EXPORT PDF] ==============");
  console.log("Query Params:", req.query);
  try {
    const filters = parseFilters(req);
    const { querySql, params } = buildQuery(filters);

    console.log("SQL Query:", querySql);
    console.log("SQL Params:", params);

    const [rows] = await db.query(querySql, params);
    console.log("SQL Rows Found:", rows.length);

    const stats = calcStats(rows);
    console.log("Calculated Stats:", stats);

    const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
    const filename = `laporkota_laporan_${timestamp}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    const doc = buildPDFDocument(stats, rows, filters);
    doc.pipe(res);
    console.log("PDF Export Stream Configured ✅");
    console.log("================================================");
  } catch (err) {
    console.error("[EXPORT PDF] Error:", err);
    res.status(500).json({ message: "Gagal mengekspor PDF", error: err.message });
  }
};

// Map routes
router.get("/excel", handleExcelExport);
router.get("/laporan/excel", handleExcelExport);
router.get("/pdf", handlePDFExport);
router.get("/laporan/pdf", handlePDFExport);

module.exports = router;
