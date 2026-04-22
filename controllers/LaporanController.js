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

    const idPenugasan = `PNG-${Date.now()}`;

    try {
      await laporanModel.ambilTugasTransaction(id, id_user, idPenugasan);
      res.status(200).json({
        success: true,
        message: "Tugas berhasil diambil",
      });
    } catch (dbError) {
      if (dbError.message === 'Laporan ini sudah diambil petugas lain') {
        return res.status(400).json({
          success: false,
          message: dbError.message,
        });
      }
      throw dbError;
    }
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