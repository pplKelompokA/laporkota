const Laporan = require("../models/Laporan");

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
    const id_laporan = 'RPT-' + Date.now();
    const tanggal_laporan = new Date();
    const status_laporan = 'menunggu';

    const laporan = await Laporan.create({
      id_laporan,
      id_user,
      id_kategori,
      judul_laporan,
      lokasi_alamat,
      latitude: latitude || null,
      longitude: longitude || null,
      status_laporan,
      tanggal_laporan,
    });

    res.status(201).json(laporan);
  } catch (error) {
    console.error("Error createLaporan:", error.message);
    res.status(500).json({ message: "Gagal menyimpan laporan" });
  }
};

module.exports = { getStats, getAllLaporan, getLaporanById, createLaporan };
