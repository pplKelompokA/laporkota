-- SEED DATA

-- 1. Roles
INSERT IGNORE INTO roles (id_role, nama_role) VALUES
  ('ROLE-01', 'masyarakat'),
  ('ROLE-02', 'petugas'),
  ('ROLE-03', 'admin');

-- 2. Users
INSERT IGNORE INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun) VALUES
  ('USR-001', 'ROLE-01', 'Budi Warga', 'budi@mail.com', 'hashedpassword123', '08123456789', 'Jl. Mawar No.1, Jakarta', 'aktif'),
  ('USR-002', 'ROLE-01', 'Siti Warga', 'siti@mail.com', 'hashedpassword456', '08987654321', 'Jl. Melati No.5, Bandung', 'aktif'),
  ('USR-PET-001', 'ROLE-02', 'Rafayel Salihin', 'rafayel@petugas.com', 'petugas123', '082222222222', 'Jakarta', 'aktif'),
  ('USR-PET-002', 'ROLE-02', 'Budi Santoso', 'budi@petugas.com', 'petugas456', '083333333333', 'Bandung', 'aktif'),
  ('USR-PET-003', 'ROLE-02', 'Siti Rahayu', 'siti@petugas.com', 'petugas789', '084444444444', 'Surabaya', 'aktif'),
  ('USR-ADMIN-001', 'ROLE-03', 'Admin01', 'admin01@laporkota.id', 'admin123', '085769977753', 'Jakarta', 'aktif');

-- 3. Kategori
INSERT IGNORE INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES
  ('KAT-01', 'Infrastruktur', 'Masalah jalan, jembatan, trotoar', 'aktif'),
  ('KAT-02', 'Penerangan', 'Masalah lampu jalan dan penerangan umum', 'aktif'),
  ('KAT-03', 'Kebersihan', 'Masalah sampah dan kebersihan lingkungan', 'aktif'),
  ('KAT-04', 'Drainase', 'Masalah saluran air dan banjir', 'aktif'),
  ('KAT-05', 'Fasilitas Umum', 'Masalah taman, halte, dan fasilitas publik', 'aktif');

-- 4. Laporan
INSERT IGNORE INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan) VALUES
  ('LAP-001', 'USR-001', 'KAT-01', 'Jalan Berlubang di Jl. Sudirman', 'Jl. Sudirman No. 45, Jakarta Pusat', '-6.202394', '106.822765', 'pending'),
  ('LAP-002', 'USR-002', 'KAT-02', 'Lampu Jalan Mati di Perumahan Griya Asri', 'Perumahan Griya Asri, Blok B-C', '-6.214620', '106.845130', 'pending'),
  ('LAP-003', 'USR-001', 'KAT-03', 'Sampah Menumpuk di TPS Pasar Minggu', 'Pasar Minggu, Jakarta Selatan', '-6.284240', '106.843650', 'selesai'),
  ('LAP-004', 'USR-002', 'KAT-01', 'Pohon Tumbang di Jl. Merdeka', 'Jl. Merdeka No. 10', '-6.175392', '106.827153', 'pending'),
  ('LAP-005', 'USR-001', 'KAT-04', 'Selokan Mampet Banjir', 'Komp. Bunga Indah', '-6.183421', '106.839812', 'pending'),
  ('LAP-006', 'USR-002', 'KAT-02', 'Tiang Listrik Miring', 'Jl. Pahlawan', '-6.234510', '106.812300', 'pending'),
  ('LAP-007', 'USR-001', 'KAT-03', 'Sampah Berserakan di Pasar Cengakareng', 'Jl. Angke', '-6.143210', '106.776510', 'pending'),
  ('LAP-008', 'USR-002', 'KAT-01', 'Jalan Tergenang Air di Pesing', 'Jl. Kebon Jeruk', '-6.164320', '106.765430', 'pending'),
  ('LAP-009', 'USR-001', 'KAT-02', 'Tiang Listrik Rusak', 'Jl. Keramat No. 81', '-6.192340', '106.843210', 'pending'),
  ('LAP-010', 'USR-001', 'KAT-04', 'Saluran Air Tersumbat di Depan Pasar', 'Jl. Pasar Raya', '-6.212340', '106.823450', 'pending'),
  ('LAP-011', 'USR-002', 'KAT-05', 'Bangku Taman Rusak Parah', 'Taman Suropati', '-6.199411', '106.832628', 'pending'),
  ('LAP-012', 'USR-001', 'KAT-01', 'Jembatan Penyeberangan Retak', 'Jl. Thamrin', '-6.188410', '106.823010', 'pending'),
  ('LAP-013', 'USR-002', 'KAT-02', 'Lampu Merah Mati Total', 'Perempatan Kuningan', '-6.225510', '106.832410', 'pending'),
  ('LAP-014', 'USR-001', 'KAT-03', 'Tumpukan Sampah Bau Menyengat', 'Pasar Senen', '-6.176410', '106.842310', 'pending'),
  ('LAP-015', 'USR-002', 'KAT-04', 'Gorong-gorong Ambles', 'Jl. Diponegoro', '-6.199320', '106.842100', 'pending'),
  ('LAP-016', 'USR-001', 'KAT-05', 'Fasilitas Halte Busway Rusak', 'Halte Dukuh Atas', '-6.205210', '106.822310', 'pending'),
  ('LAP-017', 'USR-002', 'KAT-01', 'Aspal Mengelupas Lebar', 'Jl. Gatot Subroto', '-6.234120', '106.822100', 'pending'),
  ('LAP-018', 'USR-001', 'KAT-02', 'Kabel Listrik Menjuntai ke Jalan', 'Jl. Sabang', '-6.185210', '106.825310', 'pending'),
  ('LAP-019', 'USR-002', 'KAT-03', 'Sampah Menumpuk di Bantaran Kali', 'Kali Ciliwung', '-6.214110', '106.852310', 'pending'),
  ('LAP-020', 'USR-001', 'KAT-04', 'Genangan Air Cukup Dalam', 'Kawasan Monas', '-6.175110', '106.827310', 'pending');
