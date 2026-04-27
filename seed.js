const db = require('./config/db');
async function seed() {
  try {
    await db.query("INSERT INTO users (id_user, nama, email, password) VALUES ('1', 'Rafayel', 'rafayel@test.com', '123') ON CONFLICT DO NOTHING");
    await db.query("INSERT INTO kategori (id_kategori, nama_kategori) VALUES ('K1', 'Infrastruktur'), ('K2', 'Penerangan'), ('K3', 'Kebersihan') ON CONFLICT DO NOTHING");
    await db.query("INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, status_laporan) VALUES ('1', '1', 'K1', 'Jalan Berlubang di Jl. Sudirman', 'Jl. Sudirman No. 45, Jakarta Pusat', 'pending') ON CONFLICT DO NOTHING");
    await db.query("INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, status_laporan) VALUES ('2', '1', 'K2', 'Lampu Jalan Mati di Perumahan Griya Asri', 'Perumahan Griya Asri, Blok B-C', 'pending') ON CONFLICT DO NOTHING");
    await db.query("INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, status_laporan) VALUES ('3', '1', 'K3', 'Sampah Menumpuk di TPS Pasar Minggu', 'Pasar Minggu, Jakarta Selatan', 'selesai') ON CONFLICT DO NOTHING");
    
    // Tambahan 3 laporan baru
    await db.query("INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, status_laporan) VALUES ('4', '1', 'K1', 'Pohon Tumbang di Jl. Merdeka', 'Jl. Merdeka No. 10', 'pending') ON CONFLICT DO NOTHING");
    await db.query("INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, status_laporan) VALUES ('5', '1', 'K3', 'Selokan Mampet Banjir', 'Komp. Bunga Indah', 'pending') ON CONFLICT DO NOTHING");
    await db.query("INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, status_laporan) VALUES ('6', '1', 'K2', 'Tiang Listrik Miring', 'Jl. Pahlawan', 'pending') ON CONFLICT DO NOTHING");
    
    console.log('Seed OK');
  } catch (err) {
    console.error(err);
  }
  process.exit();
}
seed();
