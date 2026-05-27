const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Pastikan folder tujuan ada, kalau belum buat otomatis
const uploadDir = path.join(__dirname, "../public/uploads/bukti");
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Konfigurasi penyimpanan file
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    // Format nama file: bukti-<id_laporan>-<timestamp>.<ext>
    const ext = path.extname(file.originalname).toLowerCase();
    const namaFile = `bukti-${req.params.id}-${Date.now()}${ext}`;
    cb(null, namaFile);
  },
});

// Filter: hanya terima JPG dan PNG
const fileFilter = (req, file, cb) => {
  const allowedTypes = ["image/jpeg", "image/jpg", "image/png"];
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error("Format file tidak didukung. Hanya JPG dan PNG."), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // Maks. 5MB
});

module.exports = upload;
