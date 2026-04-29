-- 1. Roles
INSERT INTO roles (id_role, nama_role) VALUES
  ('ROLE-01', 'masyarakat'),
  ('ROLE-02', 'petugas'),
  ('ROLE-03', 'admin')
ON CONFLICT (id_role) DO NOTHING;

-- 2. Users
INSERT INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun) VALUES
  ('USR-001', 'ROLE-01', 'Budi Warga', 'budi@mail.com', 'hashedpassword123', '08123456789', 'Jl. Mawar No.1, Jakarta', 'aktif'),
  ('USR-002', 'ROLE-01', 'Siti Warga', 'siti@mail.com', 'hashedpassword456', '08987654321', 'Jl. Melati No.5, Bandung', 'aktif'),
  ('USR-PET-001', 'ROLE-02', 'Rafayel Salihin', 'rafayel@petugas.com', 'petugas123', '082222222222', 'Jakarta', 'aktif'),
  ('USR-PET-002', 'ROLE-02', 'Budi Santoso', 'budi@petugas.com', 'petugas456', '083333333333', 'Bandung', 'aktif'),
  ('USR-PET-003', 'ROLE-02', 'Siti Rahayu', 'siti@petugas.com', 'petugas789', '084444444444', 'Surabaya', 'aktif')
ON CONFLICT (id_user) DO NOTHING;

-- 3. Kategori
INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES
  ('KAT-01', 'Infrastruktur', 'Masalah jalan, jembatan, trotoar', 'aktif'),
  ('KAT-02', 'Penerangan', 'Masalah lampu jalan dan penerangan umum', 'aktif'),
  ('KAT-03', 'Kebersihan', 'Masalah sampah dan kebersihan lingkungan', 'aktif'),
  ('KAT-04', 'Drainase', 'Masalah saluran air dan banjir', 'aktif'),
  ('KAT-05', 'Fasilitas Umum', 'Masalah taman, halte, dan fasilitas publik', 'aktif')
ON CONFLICT (id_kategori) DO NOTHING;

-- 4. Laporan
INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, status_laporan) VALUES
  ('LAP-001', 'USR-001', 'KAT-01', 'Jalan Berlubang di Jl. Sudirman', 'Jl. Sudirman No. 45, Jakarta Pusat', 'pending'),
  ('LAP-002', 'USR-002', 'KAT-02', 'Lampu Jalan Mati di Perumahan Griya Asri', 'Perumahan Griya Asri, Blok B-C', 'pending'),
  ('LAP-003', 'USR-001', 'KAT-03', 'Sampah Menumpuk di TPS Pasar Minggu', 'Pasar Minggu, Jakarta Selatan', 'selesai'),
  ('LAP-004', 'USR-002', 'KAT-01', 'Pohon Tumbang di Jl. Merdeka', 'Jl. Merdeka No. 10', 'pending'),
  ('LAP-005', 'USR-001', 'KAT-04', 'Selokan Mampet Banjir', 'Komp. Bunga Indah', 'pending'),
  ('LAP-006', 'USR-002', 'KAT-02', 'Tiang Listrik Miring', 'Jl. Pahlawan', 'pending'),
  ('LAP-007', 'USR-001', 'KAT-03', 'Sampah Berserakan di Pasar Cengakareng', 'Jl. Angke', 'pending'),
  ('LAP-008', 'USR-002', 'KAT-01', 'Jalan Tergenang Air di Pesing', 'Jl. Kebon Jeruk', 'pending'),
  ('LAP-009', 'USR-001', 'KAT-02', 'Tiang Listrik Rusak', 'Jl. Keramat No. 81', 'pending'),
  ('LAP-010', 'USR-001', 'KAT-04', 'Saluran Air Tersumbat di Depan Pasar', 'Jl. Pasar Raya', 'pending'),
  ('LAP-011', 'USR-002', 'KAT-05', 'Bangku Taman Rusak Parah', 'Taman Suropati', 'pending'),
  ('LAP-012', 'USR-001', 'KAT-01', 'Jembatan Penyeberangan Retak', 'Jl. Thamrin', 'pending'),
  ('LAP-013', 'USR-002', 'KAT-02', 'Lampu Merah Mati Total', 'Perempatan Kuningan', 'pending'),
  ('LAP-014', 'USR-001', 'KAT-03', 'Tumpukan Sampah Bau Menyengat', 'Pasar Senen', 'pending'),
  ('LAP-015', 'USR-002', 'KAT-04', 'Gorong-gorong Ambles', 'Jl. Diponegoro', 'pending'),
  ('LAP-016', 'USR-001', 'KAT-05', 'Fasilitas Halte Busway Rusak', 'Halte Dukuh Atas', 'pending'),
  ('LAP-017', 'USR-002', 'KAT-01', 'Aspal Mengelupas Lebar', 'Jl. Gatot Subroto', 'pending'),
  ('LAP-018', 'USR-001', 'KAT-02', 'Kabel Listrik Menjuntai ke Jalan', 'Jl. Sabang', 'pending'),
  ('LAP-019', 'USR-002', 'KAT-03', 'Sampah Menumpuk di Bantaran Kali', 'Kali Ciliwung', 'pending'),
  ('LAP-020', 'USR-001', 'KAT-04', 'Genangan Air Cukup Dalam', 'Kawasan Monas', 'pending')
ON CONFLICT (id_laporan) DO NOTHING;
