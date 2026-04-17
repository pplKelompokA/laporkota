const laporanModel = require("../models/laporanModel");

const getAllLaporan = async (req, res) => {
  try {
    const laporan = await laporanModel.getAllLaporan();
    const statistik = await laporanModel.getDashboardStats();

    res.status(200).json({
      success: true,
      message: "Data laporan berhasil diambil",
      data: laporan,
      statistik,
    });
  } catch (error) {
    console.error("Error getAllLaporan:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};

const ambilTugas = async (req, res) => {
  try {
    const { id } = req.params;
    const { id_user } = req.body;

    if (!id_user) {
      return res.status(400).json({
        success: false,
        message: "id_user petugas wajib diisi",
      });
    }

    const existingPenugasan = await laporanModel.checkPenugasanByLaporan(id);

    if (existingPenugasan) {
      return res.status(400).json({
        success: false,
        message: "Laporan ini sudah diambil petugas lain",
      });
    }

    const idPenugasan = `PNG-${Date.now()}`;

    await laporanModel.insertPenugasan({
      id_penugasan: idPenugasan,
      id_laporan: id,
      id_user: id_user,
      status_penugasan: "in_progress",
      catatan_petugas: "Tugas diambil oleh petugas",
    });

    await laporanModel.updateStatusLaporan(id, "in_progress");

    res.status(200).json({
      success: true,
      message: "Tugas berhasil diambil",
    });
  } catch (error) {
    console.error("Error ambilTugas:", error);
    res.status(500).json({
      success: false,
      message: "Terjadi kesalahan pada server",
    });
  }
};

module.exports = {
  getAllLaporan,
  ambilTugas,
};