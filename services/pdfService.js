// services/pdfService.js
const PDFDocument = require("pdfkit");

// ── Konstanta warna & ukuran ────────────────────────────────────────────────
const C = {
  primary: "#1E293B",      // Navy / Dark Slate
  gray100: "#F9FAFB",      // Zebra striping
  gray200: "#E5E7EB",      // Border
  gray600: "#6B7280",      // Subtitle / Muted text
  gray900: "#1E293B",      // Main text
  white: "#FFFFFF",
};

const STATUS_COLORS = {
  menunggu: "#D97706",     // Amber / Yellow dark
  valid: "#2563EB",        // Blue
  invalid: "#DC2626",      // Red
  diproses: "#EA580C",     // Orange
  selesai: "#16A34A",      // Green
};

// ── Helper: hex -> r,g,b ────────────────────────────────────────────────────
function hex(h) {
  const v = h.replace("#", "");
  return [
    parseInt(v.slice(0, 2), 16),
    parseInt(v.slice(2, 4), 16),
    parseInt(v.slice(4, 6), 16),
  ];
}

// ── Helper: filled rect ─────────────────────────────────────────────────────
function fillRect(doc, x, y, w, h, color, radius = 0) {
  const [r, g, b] = hex(color);
  doc.save().roundedRect(x, y, w, h, radius).fill([r, g, b]).restore();
}

// ── Helper: teks dengan warna ───────────────────────────────────────────────
function colorText(doc, text, x, y, color, options = {}) {
  const [r, g, b] = hex(color);
  doc.fillColor([r, g, b]).text(text, x, y, options);
}

// ── Helper: garis horizontal ────────────────────────────────────────────────
function hLine(doc, x1, x2, y, color = C.gray200, width = 0.5) {
  const [r, g, b] = hex(color);
  doc.save().moveTo(x1, y).lineTo(x2, y).strokeColor([r, g, b]).lineWidth(width).stroke().restore();
}

// ── Helper: border untuk baris/kolom tabel ───────────────────────────────────
function drawRowBorders(doc, x, y, w, h, color) {
  const [r, g, b] = hex(color);
  doc.save().strokeColor([r, g, b]).lineWidth(0.5);
  // Bottom line
  doc.moveTo(x, y + h).lineTo(x + w, y + h).stroke();
  // Left line
  doc.moveTo(x, y).lineTo(x, y + h).stroke();
  // Right line
  doc.moveTo(x + w, y).lineTo(x + w, y + h).stroke();
  doc.restore();
}

/**
 * Membuat stream PDF dari data statistik dan detail laporan.
 * @returns {PDFDocument} stream yang bisa di-pipe
 */
function buildPDFDocument(stats, rows, filters) {
  const doc = new PDFDocument({
    size: "A4",
    layout: "portrait",
    margins: { top: 24, bottom: 24, left: 24, right: 24 },
    info: {
      Title: "Laporan Data LaporKota",
      Author: "LaporKota Admin",
      Subject: "Export Data Laporan Warga",
    },
    bufferPages: true,
  });

  const PW = doc.page.width;   // A4 Width = 595.27 pt
  const ML = 24;               // margin left (24 pt)
  const MR = 24;               // margin right (24 pt)
  const CW = PW - ML - MR;     // content width (547.27 pt)

  // ── 1. HEADER FORMAL ──
  // Left: LaporKota
  doc.font("Helvetica-Bold").fontSize(16);
  colorText(doc, "LaporKota", ML, 24, C.primary);

  // Right: Total Data
  doc.font("Helvetica").fontSize(9.5);
  colorText(doc, "Total Data: ", ML, 24, C.gray600, { width: CW, align: "right" });
  doc.font("Helvetica-Bold");
  colorText(doc, `${stats.total} Laporan`, ML, 24, C.primary, { width: CW, align: "right" });

  // Left: Laporan Data Pengaduan Fasilitas Umum
  doc.font("Helvetica-Bold").fontSize(11);
  colorText(doc, "Laporan Data Pengaduan Fasilitas Umum", ML, 42, C.primary);

  // Right: Tanggal Cetak
  const printDateStr = new Date().toLocaleString("id-ID", {
    day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit"
  });
  doc.font("Helvetica").fontSize(8.5);
  colorText(doc, `Tanggal Cetak: ${printDateStr}`, ML, 42, C.gray600, { width: CW, align: "right" });

  // Periode filter
  const formatPeriod = () => {
    const from = filters.dateFrom ? new Date(filters.dateFrom).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : null;
    const to = filters.dateTo ? new Date(filters.dateTo).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : null;
    if (from && to) return `${from} - ${to}`;
    if (from) return `Mulai ${from}`;
    if (to) return `Sampai ${to}`;
    return "Semua Periode";
  };

  doc.font("Helvetica").fontSize(8.5);
  colorText(doc, `Periode: ${formatPeriod()}`, ML, 56, C.gray600);

  // Thin line under header
  hLine(doc, ML, ML + CW, 70, C.gray200, 1);

  // ── 2. RINGKASAN STATISTIK & PARAMETER PENYARINGAN ──
  const summaryY = 80;

  // Left: Summary Table
  const drawSummaryTable = (doc, x, y) => {
    const tableW = 250;
    const rowH = 15;
    const col1W = 175;
    const col2W = 75;

    // Header row
    fillRect(doc, x, y, tableW, rowH, C.primary);

    // Draw borders for header row
    const [r, g, b] = hex(C.primary);
    doc.save().strokeColor([r, g, b]).lineWidth(0.5);
    doc.moveTo(x, y).lineTo(x + tableW, y).stroke();
    doc.moveTo(x, y + rowH).lineTo(x + tableW, y + rowH).stroke();
    doc.moveTo(x, y).lineTo(x, y + rowH).stroke();
    doc.moveTo(x + tableW, y).lineTo(x + tableW, y + rowH).stroke();
    doc.restore();

    doc.font("Helvetica-Bold").fontSize(8.5);
    colorText(doc, "Metrik Ringkasan", x + 6, y + 3.5, C.white);
    colorText(doc, "Jumlah", x + col1W, y + 3.5, C.white, { width: col2W - 6, align: "right" });

    const statsRows = [
      { label: "Total Laporan", val: String(stats.total) },
      { label: "Menunggu", val: String(stats.menunggu) },
      { label: "Valid", val: String(stats.valid) },
      { label: "Invalid", val: String(stats.invalid) },
      { label: "Diproses", val: String(stats.diproses || 0) },
      { label: "Selesai", val: String(stats.selesai) },
      { label: "Persentase Penyelesaian", val: `${stats.completionRate}%` },
    ];

    let cy = y + rowH;
    statsRows.forEach((row, idx) => {
      const bg = idx % 2 === 0 ? C.white : C.gray100;
      fillRect(doc, x, cy, tableW, rowH, bg);
      drawRowBorders(doc, x, cy, tableW, rowH, C.gray200);

      doc.font("Helvetica").fontSize(8.5);
      colorText(doc, row.label, x + 6, cy + 3.5, C.gray900);
      doc.font("Helvetica-Bold").fontSize(8.5);
      colorText(doc, row.val, x + col1W, cy + 3.5, C.primary, { width: col2W - 6, align: "right" });
      cy += rowH;
    });
  };

  drawSummaryTable(doc, ML, summaryY);

  // Right: Filter Box
  const drawFilterBox = (doc, x, y) => {
    const boxW = 282;
    const boxH = 120;

    fillRect(doc, x, y, boxW, boxH, C.gray100, 4);
    doc.save().roundedRect(x, y, boxW, boxH, 4).strokeColor(hex(C.gray200)).lineWidth(0.5).stroke().restore();

    doc.font("Helvetica-Bold").fontSize(8.5);
    colorText(doc, "PARAMETER PENYARINGAN", x + 10, y + 8, C.primary);
    hLine(doc, x + 10, x + boxW - 10, y + 20, C.gray200, 0.5);

    const startTextY = y + 26;
    const rowHeight = 16;

    const statusFilter = filters.status && filters.status !== "semua" ? filters.status.toUpperCase() : "SEMUA";
    const kategoriFilter = filters.kategori && filters.kategori !== "semua" ? filters.kategori : "SEMUA";
    const dateFromFilter = filters.dateFrom ? new Date(filters.dateFrom).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "Semua Tanggal";
    const dateToFilter = filters.dateTo ? new Date(filters.dateTo).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" }) : "Semua Tanggal";

    const filterList = [
      { label: "Status Laporan", val: statusFilter },
      { label: "Kategori Kerusakan", val: kategoriFilter },
      { label: "Tanggal Mulai", val: dateFromFilter },
      { label: "Tanggal Selesai", val: dateToFilter }
    ];

    filterList.forEach((item, idx) => {
      const itemY = startTextY + idx * rowHeight;
      doc.font("Helvetica").fontSize(8);
      colorText(doc, item.label, x + 10, itemY, C.gray600);
      doc.font("Helvetica-Bold").fontSize(8);
      colorText(doc, item.val, x + 120, itemY, C.primary, { width: boxW - 130, ellipsis: true });
    });
  };

  drawFilterBox(doc, ML + 250 + 15, summaryY);

  // ── 3. DETAIL TABLE ────────────────────────────────────────────────────────
  const COL_DEFS = [
    { key: "no",       label: "No",            w: 25 },
    { key: "id",       label: "ID Laporan",    w: 90 },
    { key: "judul",    label: "Judul Laporan", w: 177 },
    { key: "kategori", label: "Kategori",      w: 70 },
    { key: "status",   label: "Status",        w: 50 },
    { key: "petugas",  label: "Petugas",       w: 85 },
    { key: "tanggal",  label: "Tanggal",       w: 50 },
  ];

  const ROW_H = 28;
  const textPaddingY = 9;
  const HEADER_H = 24;
  const startTableX = ML;
  const bottomMarginY = doc.page.height - 35; // 841.89 - 35 = 806.89 pt

  const drawColHeaders = (y) => {
    let cx = startTableX;
    fillRect(doc, startTableX, y, CW, HEADER_H, C.primary);

    // Draw borders for header row
    const [r, g, b] = hex(C.primary);
    doc.save().strokeColor([r, g, b]).lineWidth(0.5);
    doc.moveTo(startTableX, y).lineTo(startTableX + CW, y).stroke();
    doc.moveTo(startTableX, y + HEADER_H).lineTo(startTableX + CW, y + HEADER_H).stroke();
    doc.moveTo(startTableX, y).lineTo(startTableX, y + HEADER_H).stroke();
    doc.moveTo(startTableX + CW, y).lineTo(startTableX + CW, y + HEADER_H).stroke();
    doc.restore();

    COL_DEFS.forEach((col) => {
      doc.font("Helvetica-Bold").fontSize(8.5);
      const isCenter = col.key === "no" || col.key === "id" || col.key === "status" || col.key === "tanggal";
      colorText(doc, col.label, cx + (isCenter ? 0 : 6), y + 8, C.white, {
        width: col.w - (isCenter ? 0 : 12),
        align: isCenter ? "center" : "left",
      });
      cx += col.w;
    });
    return y + HEADER_H;
  };

  function formatTableDate(dateStr) {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return "-";
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  let curY = drawColHeaders(215);

  rows.forEach((laporan, idx) => {
    if (curY + ROW_H > bottomMarginY) {
      doc.addPage();
      doc.font("Helvetica-Bold").fontSize(9);
      colorText(doc, "Laporan Data Pengaduan Fasilitas Umum - LaporKota", ML, 20, C.primary);
      hLine(doc, ML, ML + CW, 32, C.gray200, 0.5);

      curY = drawColHeaders(40);
    }

    const bg = idx % 2 === 0 ? C.white : C.gray100;
    fillRect(doc, startTableX, curY, CW, ROW_H, bg);
    drawRowBorders(doc, startTableX, curY, CW, ROW_H, C.gray200);

    let cx = startTableX;
    COL_DEFS.forEach((col) => {
      let val = "-";
      if (col.key === "no") {
        val = String(idx + 1);
      } else if (col.key === "id") {
        val = laporan.id || "-";
      } else if (col.key === "judul") {
        val = laporan.judul || "-";
      } else if (col.key === "kategori") {
        val = laporan.kategori || "-";
      } else if (col.key === "petugas") {
        val = laporan.nama_petugas || "Belum Ditugaskan";
      } else if (col.key === "tanggal") {
        val = formatTableDate(laporan.tanggal_dibuat);
      }

      if (col.key === "status") {
        const statusKey = (laporan.status || "").toLowerCase().trim();
        const color = STATUS_COLORS[statusKey] || C.gray600;
        doc.font("Helvetica-Bold").fontSize(7.5);
        
        // Background kapsul
        const tw = doc.widthOfString(laporan.status || "-");
        const bx = cx + (col.w - tw - 8) / 2;
        fillRect(doc, bx, curY + textPaddingY - 1, tw + 8, 13, color, 4);

        colorText(doc, laporan.status || "-", bx + 4, curY + textPaddingY + 1.5, C.white);
      } else {
        const isCenter = col.key === "no" || col.key === "id" || col.key === "tanggal";
        const isPetugasBelumAssign = col.key === "petugas" && val === "Belum Ditugaskan";

        doc.font(col.key === "id" ? "Helvetica-Bold" : (isPetugasBelumAssign ? "Helvetica-Oblique" : "Helvetica"))
           .fontSize(8.5);

        const textColor = isPetugasBelumAssign ? C.gray600 : C.gray900;

        colorText(doc, String(val), cx + (isCenter ? 0 : 6), curY + textPaddingY, textColor, {
          width: col.w - (isCenter ? 0 : 12),
          align: isCenter ? "center" : "left",
          ellipsis: true,
          lineBreak: false,
          height: ROW_H - textPaddingY
        });
      }
      cx += col.w;
    });
    curY += ROW_H;
  });

  // ── Section Ringkasan Tambahan (jika data < 10 baris) ──
  if (rows.length < 10) {
    const summaryUnderY = curY + 20;
    const cardH = 96;

    // Card 1: Status Breakdown
    const card1X = ML;
    const card1W = 250;

    fillRect(doc, card1X, summaryUnderY, card1W, cardH, C.white);
    doc.save().roundedRect(card1X, summaryUnderY, card1W, cardH, 4).strokeColor(hex(C.gray200)).lineWidth(0.5).stroke().restore();

    doc.font("Helvetica-Bold").fontSize(8.5);
    colorText(doc, "RINGKASAN STATUS PENGADUAN", card1X + 10, summaryUnderY + 8, C.primary);
    hLine(doc, card1X + 10, card1X + card1W - 10, summaryUnderY + 20, C.gray200, 0.5);

    const statusItems = [
      { label: "Menunggu", val: String(stats.menunggu) },
      { label: "Valid", val: String(stats.valid) },
      { label: "Invalid", val: String(stats.invalid) },
      { label: "Diproses", val: String(stats.diproses || 0) },
      { label: "Selesai", val: String(stats.selesai) }
    ];

    let sY = summaryUnderY + 25;
    statusItems.forEach((item, idx) => {
      if (idx % 2 === 1) {
        fillRect(doc, card1X + 8, sY - 2, card1W - 16, 12, C.gray100, 2);
      }
      doc.font("Helvetica").fontSize(8);
      colorText(doc, item.label, card1X + 12, sY, C.gray600);
      doc.font("Helvetica-Bold").fontSize(8);
      colorText(doc, item.val, card1X + card1W - 42, sY, C.primary, { width: 30, align: "right" });
      sY += 13;
    });

    // Card 2: Kategori Breakdown
    const card2X = ML + 250 + 15;
    const card2W = 282;

    fillRect(doc, card2X, summaryUnderY, card2W, cardH, C.white);
    doc.save().roundedRect(card2X, summaryUnderY, card2W, cardH, 4).strokeColor(hex(C.gray200)).lineWidth(0.5).stroke().restore();

    doc.font("Helvetica-Bold").fontSize(8.5);
    colorText(doc, "RINGKASAN KATEGORI KERUSAKAN", card2X + 10, summaryUnderY + 8, C.primary);
    hLine(doc, card2X + 10, card2X + card2W - 10, summaryUnderY + 20, C.gray200, 0.5);

    const categoryCounts = {};
    rows.forEach(r => {
      const cat = r.kategori || "Fasilitas Umum";
      categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
    });

    let cY = summaryUnderY + 25;
    Object.entries(categoryCounts).forEach(([catName, count], idx) => {
      if (idx % 2 === 1) {
        fillRect(doc, card2X + 8, cY - 2, card2W - 16, 12, C.gray100, 2);
      }
      doc.font("Helvetica").fontSize(8);
      colorText(doc, catName, card2X + 12, cY, C.gray600);
      doc.font("Helvetica-Bold").fontSize(8);
      colorText(doc, String(count), card2X + card2W - 42, cY, C.primary, { width: 30, align: "right" });
      cY += 13;
    });
  }

  // ── Penulisan Footer di Setiap Halaman ──
  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    const PH = doc.page.height;

    // Temporarily set bottom margin to 0 to prevent automatic page-break when drawing near the bottom
    const oldBottomMargin = doc.page.margins.bottom;
    doc.page.margins.bottom = 0;

    hLine(doc, ML, ML + CW, PH - 26, C.gray200, 0.5);

    doc.font("Helvetica").fontSize(7.5);
    colorText(doc, `LaporKota | Dicetak otomatis oleh sistem | Halaman ${i + 1} dari ${totalPages}`, ML, PH - 20, C.gray600, {
      width: CW,
      align: "center"
    });

    // Restore original bottom margin
    doc.page.margins.bottom = oldBottomMargin;
  }

  doc.end();
  return doc;
}

module.exports = { buildPDFDocument };
