const Laporan = require("../models/Laporan");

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

module.exports = { getAllLaporan, getLaporanById };
