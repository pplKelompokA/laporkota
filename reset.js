const db = require('./config/db');

async function reset() {
  try {
    // 1. Menghapus semua penugasan (otomatis mengosongkan catatan_petugas)
    await db.query('DELETE FROM penugasan');

    // 2. Menghapus foto bukti perbaikan
    await db.query("DELETE FROM foto_laporan WHERE jenis_foto = 'bukti_perbaikan'");

    // 3. Mengembalikan status semua laporan ke menunggu
    await db.query("UPDATE laporan SET status_laporan = 'menunggu', updated_at = NOW()");

    console.log('Reset berhasil! Semua laporan kembali ke menunggu, bukti foto terhapus, dan catatan perbaikan dikosongkan. ✅');
  } catch (err) {
    console.error('Reset gagal:', err.message);
  } finally {
    process.exit();
  }
}

reset();
