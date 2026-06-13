const fs = require("fs");
const path = require("path");

const pdfPath = "C:\\Users\\Shaffira\\.gemini\\antigravity-ide\\scratch\\test_laporan.pdf";
const content = fs.readFileSync(pdfPath, "utf8");

console.log("PDF File size:", fs.statSync(pdfPath).size, "bytes");

// Search for common strings in the raw PDF binary
const keywords = [
  "LaporKota",
  "Laporan Data",
  "RINCIAN STATUS",
  "RINCIAN KATEGORI",
  "Belum Ditugaskan",
  "Total Laporan",
  "Dicetak otomatis oleh sistem"
];

keywords.forEach(kw => {
  const found = content.includes(kw);
  console.log(`Contains "${kw}":`, found);
});
