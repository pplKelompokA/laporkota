const fs = require("fs");
const path = require("path");
const db = require("../config/db");
const { buildExcelWorkbook } = require("../services/excelService");
const { buildPDFDocument } = require("../services/pdfService");

// ── Copy query logic from exportRoutes for testing ──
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
  if (filters.status && filters.status !== "semua") {
    conditions.push("l.status_laporan = ?");
    params.push(filters.status.toLowerCase().trim());
  }
  if (filters.kategori && filters.kategori !== "semua") {
    conditions.push("k.nama_kategori = ?");
    params.push(filters.kategori.trim());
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

async function runTest() {
  const scratchDir = "C:\\Users\\Shaffira\\.gemini\\antigravity-ide\\scratch";
  if (!fs.existsSync(scratchDir)) {
    fs.mkdirSync(scratchDir, { recursive: true });
  }

  console.log("MySQL Connecting...");
  
  // Test filters
  const filters = {
    dateFrom: null,
    dateTo: null,
    status: "semua",
    kategori: "semua"
  };

  try {
    const { querySql, params } = buildQuery(filters);
    console.log("Running SQL Query...");
    const [rows] = await db.query(querySql, params);
    console.log(`Successfully fetched ${rows.length} rows.`);
    console.log("Sample row:", rows[0]);

    const stats = calcStats(rows);
    console.log("Stats calculated:", stats);

    // 1. Generate Excel
    console.log("Generating Excel workbook...");
    const workbook = await buildExcelWorkbook(stats, rows, filters);
    const excelPath = path.join(scratchDir, "test_laporan.xlsx");
    await workbook.xlsx.writeFile(excelPath);
    console.log("Excel file written to:", excelPath);

    // 2. Generate PDF
    console.log("Generating PDF document...");
    const doc = buildPDFDocument(stats, rows, filters);
    const pdfPath = path.join(scratchDir, "test_laporan.pdf");
    const writeStream = fs.createWriteStream(pdfPath);
    doc.pipe(writeStream);
    
    writeStream.on("finish", () => {
      console.log("PDF file written to:", pdfPath);
      console.log("All tests completed successfully! ✅");
      process.exit(0);
    });
  } catch (err) {
    console.error("Test failed with error:", err);
    process.exit(1);
  }
}

runTest();
