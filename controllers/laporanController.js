const Laporan = require("../models/Laporan");
const LaporanModel = require("../models/LaporanModel");

const getStats = async (req, res) => {
  try {
    const stats = await Laporan.findStats();
    res.json(stats);
  } catch (error) {
    console.error("Error getStats:", error.message);
    res.status(500).json({ message: "Gagal mengambil statistik laporan" });
  }
};

const getAllLaporan = async (req, res) => {
  try {
    const laporan = await Laporan.findAll();
    res.json(laporan);
  } catch (error) {
    console.error("Error getAllLaporan:", error.message);
    res.status(500).json({ message: "Gagal mengambil data laporan" });
  }
};

const getLaporanById = async (req, res) => {
  const { id } = req.params;
  try {
    const laporan = await Laporan.findById(id);
    if (!laporan) {
      return res.status(404).json({ message: "Laporan tidak ditemukan" });
    }
    res.json(laporan);
  } catch (error) {
    console.error("Error getLaporanById:", error.message);
    res.status(500).json({ message: "Gagal mengambil detail laporan" });
  }
};

const createLaporan = async (req, res) => {
  const { id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude } = req.body;
  try {
    const laporan = await Laporan.create({ id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude });
    res.status(201).json(laporan);
  } catch (error) {
    console.error("Error createLaporan:", error.message);
    res.status(500).json({ message: "Gagal menyimpan laporan" });
  }
};

// ── Petugas: Ambil Tugas ──────────────────────────────────────
const ambilTugas = async (req, res) => {
  const { id } = req.params;
  const { id_user } = req.body;

  if (!id_user) {
    return res.status(400).json({ success: false, message: "id_user diperlukan" });
  }

  try {
    const idPenugasan = `PEN-${Date.now()}`;
    await LaporanModel.ambilTugasTransaction(id, id_user, idPenugasan);
    res.json({ success: true, message: "Tugas berhasil diambil" });
  } catch (error) {
    console.error("Error ambilTugas:", error.message);
    if (error.message === "Laporan ini sudah diambil petugas lain") {
      return res.status(409).json({ success: false, message: error.message });
    }
    res.status(500).json({ success: false, message: "Gagal mengambil tugas" });
  }
};

// ── Petugas: Update Status Laporan (selesaikan) ───────────────
const updateStatusLaporan = async (req, res) => {
  const { id } = req.params;
  const { status_laporan } = req.body;

  if (!status_laporan) {
    return res.status(400).json({ success: false, message: "status_laporan diperlukan" });
  }

  try {
    await LaporanModel.updateStatusLaporan(id, status_laporan);
    res.json({ success: true, message: "Status laporan berhasil diperbarui" });
  } catch (error) {
    console.error("Error updateStatusLaporan:", error.message);
    res.status(500).json({ success: false, message: "Gagal memperbarui status laporan" });
  }
};

// ── Petugas: Upload Foto Bukti Perbaikan ─────────────────────
const uploadBuktiFoto = async (req, res) => {
  const { id } = req.params;
  const { id_user, catatan } = req.body;

  if (!req.file) {
    return res.status(400).json({ success: false, message: "File foto diperlukan" });
  }

  try {
    const idFoto = `FOTO-${Date.now()}`;
    const filePath = `/uploads/bukti/${req.file.filename}`;
    const userId = id_user || "USR-UNKNOWN";

    await LaporanModel.saveFotoBukti(idFoto, id, userId, filePath, catatan);

    res.json({
      success: true,
      message: "Foto bukti perbaikan dan catatan berhasil diunggah",
      data: { id_foto: idFoto, file_path: filePath, catatan: catatan || null },
    });
  } catch (error) {
    console.error("Error uploadBuktiFoto:", error.message);
    res.status(500).json({ success: false, message: "Gagal menyimpan foto bukti" });
  }
};

const getRiwayatPetugas = async (req, res) => {
  const { id } = req.params;
  try {
    const riwayat = await Laporan.findHistoryByPetugas(id);
    res.json({ success: true, data: riwayat });
  } catch (error) {
    console.error("Error getRiwayatPetugas:", error.message);
    res.status(500).json({ success: false, message: "Gagal mengambil riwayat tugas petugas" });
  }
};

module.exports = {
  getStats,
  getAllLaporan,
  getLaporanById,
  createLaporan,
  ambilTugas,
  updateStatusLaporan,
  uploadBuktiFoto,
  getRiwayatPetugas,
};
