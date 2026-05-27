const db = require('./config/db');

async function reset() {
  try {
    await db.query('DELETE FROM penugasan');
    await db.query("DELETE FROM foto_laporan WHERE jenis_foto = 'bukti_perbaikan'");
    await db.query("UPDATE laporan SET status_laporan = 'menunggu', updated_at = NOW()");
    console.log('Reset berhasil! Semua laporan kembali ke menunggu dan bukti foto terhapus.');
  } catch (err) {
    console.error('Reset gagal:', err.message);
  } finally {
    process.exit();
  }
}

reset();
