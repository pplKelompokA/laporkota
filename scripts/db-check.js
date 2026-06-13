const db = require('../config/db');

async function check() {
  try {
    const [laporan] = await db.query("SELECT id_laporan, id_kategori, status_laporan, status, tanggal_laporan FROM laporan");
    console.log("=== LAPORAN DATA ===");
    console.log(`Total reports: ${laporan.length}`);
    laporan.forEach(l => {
      console.log(`ID: ${l.id_laporan}, Kategori ID: ${l.id_kategori}, status_laporan: '${l.status_laporan}', status: '${l.status}', tanggal_laporan: ${l.tanggal_laporan}`);
    });

    const [kategori] = await db.query("SELECT id_kategori, nama_kategori, status_kategori, status FROM kategori");
    console.log("\n=== KATEGORI DATA ===");
    kategori.forEach(k => {
      console.log(`ID: ${k.id_kategori}, Nama: '${k.nama_kategori}', status_kategori: '${k.status_kategori}', status: '${k.status}'`);
    });

    process.exit(0);
  } catch (err) {
    console.error("Error running check:", err);
    process.exit(1);
  }
}

check();
