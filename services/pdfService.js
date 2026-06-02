// services/pdfService.js
const PDFDocument = require("pdfkit");

// ── Konstanta warna & ukuran ────────────────────────────────────────────────
const C = {
  primary: "#1E40AF",
  primaryLight: "#DBEAFE",
  accent: "#7C3AED",
  success: "#16A34A",
  successBg: "#DCFCE7",
  danger: "#DC2626",
  dangerBg: "#FEE2E2",
  warning: "#CA8A04",
  warningBg: "#FEF9C3",
  info: "#2563EB",
  infoBg: "#DBEAFE",
  gray100: "#F3F4F6",
  gray200: "#E5E7EB",
  gray600: "#6B7280",
  gray900: "#111827",
  white: "#FFFFFF",
};

const STATUS_COLORS = {
  menunggu: { bg: C.warningBg, text: "#713F12" },
  valid: { bg: C.infoBg, text: "#1E3A8A" },
  invalid: { bg: C.dangerBg, text: "#7F1D1D" },
  selesai: { bg: C.successBg, text: "#14532D" },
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

/**
 * Membuat stream PDF dari data statistik dan detail laporan.
 * @returns {PDFDocument} stream yang bisa di-pipe
 */
function buildPDFDocument(stats, rows, filters) {
  const doc = new PDFDocument({
    size: "A4",
    layout: "landscape",
    margins: { top: 40, bottom: 40, left: 40, right: 40 },
    info: {
      Title: "LaporKota – Laporan Statistik",
      Author: "LaporKota Admin",
      Subject: "Export Data Statistik",
    },
    bufferPages: true,
  });

  const PW = doc.page.width;   // 841.89
  const ML = 40;               // margin left
  const MR = 40;               // margin right
  const CW = PW - ML - MR;    // content width

  // ── HALAMAN 1: Header + Filter + Statistik ──────────────────────────────
  _drawHeader(doc, PW, ML, CW);
  _drawFilterBox(doc, ML, CW, filters);
  _drawStatCards(doc, ML, CW, stats);

  // ── HALAMAN 2+: Tabel detail ────────────────────────────────────────────
  doc.addPage();
  _drawTableHeader(doc, ML, MR, CW);
  _drawTable(doc, rows, ML, MR, CW, PW);

  // ── Nomor halaman di setiap halaman ─────────────────────────────────────
  const totalPages = doc.bufferedPageRange().count;
  for (let i = 0; i < totalPages; i++) {
    doc.switchToPage(i);
    const PH = doc.page.height;
    doc.fontSize(8).fillColor(hex(C.gray600));
    doc
      .fillColor(hex(C.gray600))
      .fontSize(8)
      .text(
        `Halaman ${i + 1} dari ${totalPages}  ·  LaporKota  ·  Dicetak: ${new Date().toLocaleString("id-ID")}`,
        ML,
        PH - 25,
        { width: CW, align: "center" }
      );
    hLine(doc, ML, ML + CW, PH - 30, C.gray200);
  }

  doc.end();
  return doc;
}

// ── Sub-fungsi: Header halaman ─────────────────────────────────────────────
function _drawHeader(doc, PW, ML, CW) {
  // Background strip biru
  fillRect(doc, 0, 0, PW, 64, C.primary);

  // Logo placeholder (lingkaran + L)
  fillRect(doc, ML, 12, 40, 40, "#FFFFFF", 8);
  colorText(doc, "L", ML + 13, 18, C.primary, { fontSize: 22, continued: false });

  // Judul
  doc.font("Helvetica-Bold").fontSize(20);
  colorText(doc, "LaporKota", ML + 52, 14, C.white);
  doc.font("Helvetica").fontSize(10);
  colorText(doc, "Laporan Statistik & Detail Pengaduan", ML + 52, 38, "#BFDBFE");

  // Tanggal di kanan
  doc.font("Helvetica").fontSize(9);
  const dateStr = new Date().toLocaleDateString("id-ID", {
    weekday: "long", year: "numeric", month: "long", day: "numeric",
  });
  colorText(doc, dateStr, 0, 24, C.white, { width: PW - ML - 10, align: "right" });

  doc.y = 80;
}

// ── Sub-fungsi: Kotak filter aktif ─────────────────────────────────────────
function _drawFilterBox(doc, ML, CW, filters) {
  const startY = doc.y;
  const boxH = 90;

  fillRect(doc, ML, startY, CW, boxH, "#F0F9FF", 6);
  doc.rect(ML, startY, CW, boxH).strokeColor(hex("#BFDBFE")).lineWidth(0.5).stroke();

  doc.font("Helvetica-Bold").fontSize(10);
  colorText(doc, "Filter Aktif", ML + 10, startY + 10, C.primary);

  const filterList = [
    { label: "Tanggal", value: `${filters.dateFrom || "Semua"} – ${filters.dateTo || "Semua"}` },
    { label: "Status", value: filters.status || "Semua" },
    { label: "Kategori", value: filters.kategori || "Semua" },
    { label: "Lokasi", value: filters.lokasi || "Semua" },
    { label: "Kata Kunci", value: filters.keyword || "-" },
  ];

  // 2 baris × kolom
  const colW = CW / 3;
  filterList.forEach((f, i) => {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const fx = ML + 10 + col * colW;
    const fy = startY + 28 + row * 26;

    doc.font("Helvetica-Bold").fontSize(8);
    colorText(doc, f.label + ": ", fx, fy, C.gray600);
    doc.font("Helvetica").fontSize(8);
    colorText(doc, f.value, fx + 60, fy, C.gray900);
  });

  doc.y = startY + boxH + 14;
}

// ── Sub-fungsi: Kartu statistik ─────────────────────────────────────────────
function _drawStatCards(doc, ML, CW, stats) {
  const startY = doc.y;
  const cardDefs = [
    { label: "Total Laporan", value: stats.total, bg: C.primary, fg: C.white },
    { label: "Menunggu", value: stats.menunggu, bg: C.warningBg, fg: "#713F12" },
    { label: "Valid", value: stats.valid, bg: C.infoBg, fg: "#1E3A8A" },
    { label: "Invalid", value: stats.invalid, bg: C.dangerBg, fg: "#7F1D1D" },
    { label: "Selesai", value: stats.selesai, bg: C.successBg, fg: "#14532D" },
    { label: "Completion Rate", value: `${stats.completionRate}%`, bg: "#EDE9FE", fg: "#4C1D95" },
  ];

  const n = cardDefs.length;
  const gap = 10;
  const cardW = (CW - gap * (n - 1)) / n;
  const cardH = 70;

  cardDefs.forEach((card, i) => {
    const cx = ML + i * (cardW + gap);
    fillRect(doc, cx, startY, cardW, cardH, card.bg, 8);
    doc.rect(cx, startY, cardW, cardH).strokeColor(hex(C.gray200)).lineWidth(0.5).stroke();

    doc.font("Helvetica-Bold").fontSize(22);
    colorText(doc, String(card.value), cx, startY + 12, card.fg, {
      width: cardW,
      align: "center",
    });

    doc.font("Helvetica").fontSize(8);
    colorText(doc, card.label, cx, startY + 46, card.fg, {
      width: cardW,
      align: "center",
    });
  });

  doc.y = startY + cardH + 20;
}

// ── Sub-fungsi: Header tabel (halaman 2+) ───────────────────────────────────
function _drawTableHeader(doc, ML, MR, CW) {
  fillRect(doc, 0, 0, doc.page.width, 64, C.primary);

  doc.font("Helvetica-Bold").fontSize(16);
  colorText(doc, "Detail Laporan", ML, 20, C.white);
  doc.font("Helvetica").fontSize(9);
  colorText(doc, "Data laporan sesuai filter yang diterapkan", ML, 42, "#BFDBFE");

  doc.y = 76;
}

// ── Sub-fungsi: Tabel data ───────────────────────────────────────────────────
const COL_DEFS = [
  { key: "id",             label: "ID",           w: 48  },
  { key: "judul",          label: "Judul",         w: 180 },
  { key: "kategori",       label: "Kategori",      w: 90  },
  { key: "lokasi",         label: "Lokasi",        w: 100 },
  { key: "status",         label: "Status",        w: 65  },
  { key: "tanggal_dibuat", label: "Tgl. Dibuat",   w: 70  },
  { key: "nama_pelapor",   label: "Pelapor",       w: 100 },
];

function _drawTable(doc, rows, ML, MR, CW, PW) {
  const ROW_H = 22;
  const HEADER_H = 26;

  // Hitung offset X per kolom (center jika total < CW)
  const totalColW = COL_DEFS.reduce((s, c) => s + c.w, 0);
  const startX = ML + (CW - totalColW) / 2;

  // Gambar header tabel
  const drawColHeaders = (y) => {
    let cx = startX;
    fillRect(doc, startX, y, totalColW, HEADER_H, C.primary);
    COL_DEFS.forEach((col) => {
      doc.font("Helvetica-Bold").fontSize(8);
      colorText(doc, col.label, cx, y + 8, C.white, {
        width: col.w,
        align: "center",
      });
      cx += col.w;
    });
    return y + HEADER_H;
  };

  let curY = drawColHeaders(doc.y);

  rows.forEach((laporan, idx) => {
    // Page break
    if (curY + ROW_H > doc.page.height - 50) {
      doc.addPage();
      _drawTableHeader(doc, ML, MR, CW);
      curY = drawColHeaders(doc.y);
    }

    const bgColor = idx % 2 === 0 ? C.white : C.gray100;
    fillRect(doc, startX, curY, totalColW, ROW_H, bgColor);

    // Border bawah baris
    hLine(doc, startX, startX + totalColW, curY + ROW_H, C.gray200);

    const statusKey = (laporan.status || "").toLowerCase();
    const sc = STATUS_COLORS[statusKey] || { bg: C.gray100, text: C.gray600 };

    let cx = startX;
    COL_DEFS.forEach((col) => {
      let val = laporan[col.key] ?? "-";

      if (col.key === "tanggal_dibuat" && val !== "-") {
        val = new Date(val).toLocaleDateString("id-ID");
      }

      // Badge khusus untuk status
      if (col.key === "status") {
        const badgeW = col.w - 8;
        const badgeX = cx + 4;
        const badgeY = curY + 4;
        fillRect(doc, badgeX, badgeY, badgeW, ROW_H - 8, sc.bg, 4);
        doc.font("Helvetica-Bold").fontSize(7);
        colorText(doc, String(val).toUpperCase(), badgeX, badgeY + 4, sc.text, {
          width: badgeW,
          align: "center",
        });
      } else {
        doc.font("Helvetica").fontSize(8);
        colorText(doc, String(val), cx + 4, curY + 7, C.gray900, {
          width: col.w - 8,
          ellipsis: true,
          lineBreak: false,
        });
      }

      cx += col.w;
    });

    curY += ROW_H;
  });

  // Border luar tabel
  doc
    .rect(startX, doc.y + HEADER_H, totalColW, curY - (doc.y + HEADER_H))
    .strokeColor(hex(C.gray200))
    .lineWidth(0.5)
    .stroke();
}

module.exports = { buildPDFDocument };
