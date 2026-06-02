// routes/exportRoutes.js
const express = require("express");
const router = express.Router();
const db = require("../config/db"); // sesuaikan path koneksi MySQL Anda
const { buildExcelWorkbook } = require("../services/excelService");
const { buildPDFDocument } = require("../services/pdfService");

// ── Helper: bangun query MySQL sesuai filter ─────────────────────────────────
function buildQuery(filters) {
  const conditions = [];
  const params = [];

  if (filters.dateFrom) {
    conditions.push("DATE(l.tanggal_dibuat) >= ?");
    params.push(filters.dateFrom);
  }
  if (filters.dateTo) {
    conditions.push("DATE(l.tanggal_dibuat) <= ?");
    params.push(filters.dateTo);
  }
  if (filters.status && filters.status !== "semua") {
    conditions.push("l.status = ?");
    params.push(filters.status);
  }
  if (filters.kategori && filters.kategori !== "semua") {
    conditions.push("l.kategori = ?");
    params.push(filters.kategori);
  }
  if (filters.lokasi) {
    conditions.push("l.lokasi LIKE ?");
    params.push(`%${filters.lokasi}%`);
  }
  if (filters.keyword) {
    conditions.push("(l.judul LIKE ? OR l.deskripsi LIKE ?)");
    params.push(`%${filters.keyword}%`, `%${filters.keyword}%`);
  }

  const WHERE = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const querySql = `
    SELECT
      l.id,
      l.judul,
      l.kategori,
      l.lokasi,
      l.status,
      l.tanggal_dibuat,
      u.nama AS nama_pelapor
    FROM laporan l
    LEFT JOIN users u ON l.user_id = u.id
    ${WHERE}
    ORDER BY l.tanggal_dibuat DESC
  `;

  return { querySql, params };
}

// ── Helper: hitung statistik dari baris hasil query ─────────────────────────
function calcStats(rows) {
  const total = rows.length;
  const menunggu = rows.filter((r) => r.status?.toLowerCase() === "menunggu").length;
  const valid = rows.filter((r) => r.status?.toLowerCase() === "valid").length;
  const invalid = rows.filter((r) => r.status?.toLowerCase() === "invalid").length;
  const selesai = rows.filter((r) => r.status?.toLowerCase() === "selesai").length;
  const completionRate = total > 0 ? Math.round((selesai / total) * 100) : 0;

  return { total, menunggu, valid, invalid, selesai, completionRate };
}

// ── Middleware: parse filter dari query string ───────────────────────────────
function parseFilters(req) {
  return {
    dateFrom: req.query.dateFrom || null,
    dateTo: req.query.dateTo || null,
    status: req.query.status || null,
    kategori: req.query.kategori || null,
    lokasi: req.query.lokasi || null,
    keyword: req.query.keyword || null,
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/export/excel
// ─────────────────────────────────────────────────────────────────────────────
router.get("/excel", async (req, res) => {
  try {
    const filters = parseFilters(req);
    const { querySql, params } = buildQuery(filters);

    const [rows] = await db.promise().query(querySql, params);
    const stats = calcStats(rows);

    const workbook = await buildExcelWorkbook(stats, rows, filters);

    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `laporkota-statistik-${timestamp}.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (err) {
    console.error("[EXPORT EXCEL] Error:", err);
    res.status(500).json({ message: "Gagal mengekspor Excel", error: err.message });
  }
});

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/export/pdf
// ─────────────────────────────────────────────────────────────────────────────
router.get("/pdf", async (req, res) => {
  try {
    const filters = parseFilters(req);
    const { querySql, params } = buildQuery(filters);

    const [rows] = await db.promise().query(querySql, params);
    const stats = calcStats(rows);

    const timestamp = new Date().toISOString().slice(0, 10);
    const filename = `laporkota-statistik-${timestamp}.pdf`;

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);

    const doc = buildPDFDocument(stats, rows, filters);
    doc.pipe(res);
    // doc.end() dipanggil di dalam buildPDFDocument
  } catch (err) {
    console.error("[EXPORT PDF] Error:", err);
    res.status(500).json({ message: "Gagal mengekspor PDF", error: err.message });
  }
});

module.exports = router;
