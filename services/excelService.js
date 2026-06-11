// services/excelService.js
const ExcelJS = require("exceljs");

/**
 * Membuat file Excel dari data statistik dan detail laporan.
 * @param {Object} stats - Ringkasan statistik
 * @param {Array}  rows  - Array objek detail laporan
 * @param {Object} filters - Filter yang sedang aktif
 * @returns {ExcelJS.Workbook}
 */
async function buildExcelWorkbook(stats, rows, filters) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = "LaporKota";
  workbook.created = new Date();

  // ── SHEET 1: Ringkasan ──────────────────────────────────────────────────────
  const summarySheet = workbook.addWorksheet("Ringkasan");

  // Judul utama
  summarySheet.mergeCells("A1:D1");
  const titleCell = summarySheet.getCell("A1");
  titleCell.value = "LaporKota – Ringkasan Statistik Laporan";
  titleCell.font = { bold: true, size: 16, color: { argb: "FF1E40AF" } };
  titleCell.alignment = { horizontal: "center" };

  // Tanggal cetak
  summarySheet.mergeCells("A2:D2");
  const printDate = summarySheet.getCell("A2");
  printDate.value = `Dicetak: ${new Date().toLocaleString("id-ID")}`;
  printDate.font = { italic: true, size: 10, color: { argb: "FF6B7280" } };
  printDate.alignment = { horizontal: "center" };

  summarySheet.addRow([]);

  // ── Informasi filter aktif ──
  summarySheet.addRow(["FILTER AKTIF"]).getCell(1).font = {
    bold: true,
    size: 12,
    color: { argb: "FF374151" },
  };

  const filterStyle = {
    labelFont: { bold: true, size: 11 },
    valueFont: { size: 11 },
    labelFill: {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFE0E7FF" },
    },
  };

  const filterEntries = [
    ["Tanggal Mulai", filters.dateFrom || "Semua"],
    ["Tanggal Akhir", filters.dateTo || "Semua"],
    ["Status", filters.status || "Semua"],
    ["Kategori", filters.kategori || "Semua"],
    ["Lokasi / Wilayah", filters.lokasi || "Semua"],
    ["Kata Kunci", filters.keyword || "-"],
  ];

  filterEntries.forEach(([label, value]) => {
    const row = summarySheet.addRow([label, value]);
    row.getCell(1).font = filterStyle.labelFont;
    row.getCell(1).fill = filterStyle.labelFill;
    row.getCell(2).font = filterStyle.valueFont;
  });

  summarySheet.addRow([]);

  // ── Ringkasan statistik ──
  summarySheet.addRow(["RINGKASAN STATISTIK"]).getCell(1).font = {
    bold: true,
    size: 12,
    color: { argb: "FF374151" },
  };

  const statDef = [
    ["Total Laporan", stats.total, "FF1E40AF"],
    ["Menunggu", stats.menunggu, "FFEAB308"],
    ["Valid", stats.valid, "FF2563EB"],
    ["Invalid", stats.invalid, "FFDC2626"],
    ["Diproses", stats.diproses || 0, "FFFBBF24"],
    ["Selesai", stats.selesai, "FF16A34A"],
    ["Completion Rate", `${stats.completionRate}%`, "FF7C3AED"],
  ];

  statDef.forEach(([label, value, argb]) => {
    const row = summarySheet.addRow([label, value]);
    row.getCell(1).font = { bold: true, size: 11 };
    row.getCell(2).font = { bold: true, size: 13, color: { argb: `FF${argb.slice(2)}` } };
    row.getCell(2).alignment = { horizontal: "center" };
    row.getCell(1).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FFF9FAFB" },
    };
  });

  // Lebar kolom
  summarySheet.getColumn(1).width = 28;
  summarySheet.getColumn(2).width = 22;
  summarySheet.getColumn(3).width = 18;
  summarySheet.getColumn(4).width = 18;

  // ── SHEET 2: Detail Laporan ─────────────────────────────────────────────────
  const detailSheet = workbook.addWorksheet("Detail Laporan");

  // Header tabel (11 Kolom)
  const headers = [
    "ID Laporan",
    "Judul Laporan",
    "Deskripsi",
    "Kategori",
    "Status",
    "Nama Pelapor",
    "No. WhatsApp",
    "Lokasi",
    "Petugas",
    "Tanggal Laporan",
    "Tanggal Update",
  ];

  const headerRow = detailSheet.addRow(headers);
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 11 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF1E40AF" },
    };
    cell.alignment = { horizontal: "center", vertical: "middle", wrapText: true };
    cell.border = {
      bottom: { style: "thin", color: { argb: "FFBFDBFE" } },
    };
  });
  headerRow.height = 28;

  // Status color map
  const statusColorMap = {
    menunggu: { bg: "FFFEF9C3", fg: "FF713F12" },
    valid: { bg: "FFDBEAFE", fg: "FF1E3A8A" },
    invalid: { bg: "FFFEE2E2", fg: "FF7F1D1D" },
    diproses: { bg: "FFFEF3C7", fg: "FF92400E" },
    selesai: { bg: "FFDCFCE7", fg: "FF14532D" },
  };

  // Baris data
  rows.forEach((laporan, idx) => {
    const statusKey = (laporan.status || "").toLowerCase();
    const colors = statusColorMap[statusKey] || { bg: "FFFFFFFF", fg: "FF374151" };

    const row = detailSheet.addRow([
      laporan.id,
      laporan.judul,
      laporan.deskripsi || "-",
      laporan.kategori || "-",
      laporan.status || "-",
      laporan.nama_pelapor || "-",
      laporan.wa_pelapor || "-",
      laporan.lokasi || "-",
      laporan.nama_petugas || "-",
      laporan.tanggal_dibuat
        ? new Date(laporan.tanggal_dibuat).toLocaleDateString("id-ID")
        : "-",
      laporan.tanggal_update
        ? new Date(laporan.tanggal_update).toLocaleDateString("id-ID")
        : "-",
    ]);

    row.height = 22;

    // Zebra stripe
    const bgBase = idx % 2 === 0 ? "FFFFFFFF" : "FFF8FAFC";

    row.eachCell((cell, colNumber) => {
      cell.font = { size: 10, color: { argb: "FF374151" } };
      cell.alignment = { vertical: "middle", wrapText: colNumber === 2 || colNumber === 3 || colNumber === 8 };
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: bgBase },
      };
      cell.border = {
        bottom: { style: "hair", color: { argb: "FFE5E7EB" } },
      };
    });

    // Warnai kolom Status secara khusus (Kolom 5)
    const statusCell = row.getCell(5);
    statusCell.font = { bold: true, size: 10, color: { argb: colors.fg } };
    statusCell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: colors.bg },
    };
    statusCell.alignment = { horizontal: "center", vertical: "middle" };
  });

  // Lebar kolom
  detailSheet.getColumn(1).width = 16;  // ID Laporan
  detailSheet.getColumn(2).width = 30;  // Judul Laporan
  detailSheet.getColumn(3).width = 40;  // Deskripsi
  detailSheet.getColumn(4).width = 18;  // Kategori
  detailSheet.getColumn(5).width = 14;  // Status
  detailSheet.getColumn(6).width = 20;  // Nama Pelapor
  detailSheet.getColumn(7).width = 18;  // No. WhatsApp
  detailSheet.getColumn(8).width = 28;  // Lokasi
  detailSheet.getColumn(9).width = 20;  // Petugas
  detailSheet.getColumn(10).width = 18; // Tanggal Laporan
  detailSheet.getColumn(11).width = 18; // Tanggal Update

  // Auto-filter header
  detailSheet.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: 1, column: headers.length },
  };

  // Freeze baris header
  detailSheet.views = [{ state: "frozen", ySplit: 1 }];

  return workbook;
}

module.exports = { buildExcelWorkbook };
