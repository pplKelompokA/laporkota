-- ROLES
CREATE TABLE IF NOT EXISTS roles (
  id_role VARCHAR(50) PRIMARY KEY,
  nama_role VARCHAR(50)
);

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id_user VARCHAR(50) PRIMARY KEY,
  id_role VARCHAR(50),
  nama VARCHAR(100),
  email VARCHAR(100),
  password VARCHAR(255),
  no_hp VARCHAR(20),
  alamat VARCHAR(255),
  status_akun VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_role) REFERENCES roles(id_role)
);

-- KATEGORI
CREATE TABLE IF NOT EXISTS kategori (
  id_kategori VARCHAR(50) PRIMARY KEY,
  nama_kategori VARCHAR(100),
  deskripsi_kategori VARCHAR(255),
  status_kategori VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- LAPORAN (CORE)
CREATE TABLE IF NOT EXISTS laporan (
  id_laporan VARCHAR(50) PRIMARY KEY,
  id_user VARCHAR(50),
  id_kategori VARCHAR(50),
  judul_laporan VARCHAR(150),
  lokasi_alamat VARCHAR(255),
  latitude DECIMAL(10,7),
  longitude DECIMAL(10,7),
  status_laporan VARCHAR(20),
  tanggal_laporan TIMESTAMP,
  tanggal_verifikasi TIMESTAMP NULL,
  tanggal_selesai TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user) REFERENCES users(id_user),
  FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori)
);

-- FOTO LAPORAN
CREATE TABLE IF NOT EXISTS foto_laporan (
  id_foto VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  file_path VARCHAR(255),
  jenis_foto VARCHAR(50),
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- KOMENTAR
CREATE TABLE IF NOT EXISTS komentar (
  id_komentar VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  isi_komentar VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- NOTIFIKASI
CREATE TABLE IF NOT EXISTS notifikasi (
  id_notifikasi VARCHAR(50) PRIMARY KEY,
  id_user VARCHAR(50),
  id_laporan VARCHAR(50),
  judul_notifikasi VARCHAR(150),
  pesan VARCHAR(255),
  jenis_notifikasi VARCHAR(50),
  status_baca VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user) REFERENCES users(id_user),
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan)
);

-- VERIFIKASI LAPORAN
CREATE TABLE IF NOT EXISTS verifikasi_laporan (
  id_verifikasi VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  status_verifikasi VARCHAR(20),
  catatan_verifikasi VARCHAR(255),
  tanggal_verifikasi TIMESTAMP,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- PENUGASAN
CREATE TABLE IF NOT EXISTS penugasan (
  id_penugasan VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  tanggal_claim TIMESTAMP,
  status_penugasan VARCHAR(20),
  catatan_petugas VARCHAR(255),
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- DUKUNGAN LAPORAN (LIKE / SUPPORT)
CREATE TABLE IF NOT EXISTS dukungan_laporan (
  id_dukungan VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- STATUS HISTORY
CREATE TABLE IF NOT EXISTS status_history (
  id_history VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  status VARCHAR(20),
  keterangan VARCHAR(255),
  changed_at TIMESTAMP,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- EXPORT LOG
CREATE TABLE IF NOT EXISTS export_log (
  id_export VARCHAR(50) PRIMARY KEY,
  id_user VARCHAR(50),
  format_export VARCHAR(20),
  filter_kategori VARCHAR(100),
  filter_status VARCHAR(50),
  tanggal_export TIMESTAMP,
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);
-- 1. Roles
INSERT INTO roles (id_role, nama_role) VALUES
  ('ROLE-01', 'masyarakat'),
  ('ROLE-02', 'petugas'),
  ('ROLE-03', 'admin')
ON CONFLICT (id_role) DO NOTHING;

-- 2. Users
INSERT INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun) VALUES
  ('USR-001', 'ROLE-01', 'Budi Santoso', 'budi@mail.com', 'hashedpassword123', '08123456789', 'Jl. Mawar No.1, Jakarta', 'aktif'),
  ('USR-002', 'ROLE-01', 'Siti Rahayu', 'siti@mail.com', 'hashedpassword456', '08987654321', 'Jl. Melati No.5, Bandung', 'aktif'),
  ('USR-PET-001', 'ROLE-02', 'Rafayel Salihin', 'rafayel@mail.com', '123456', '082222222222', 'Jakarta', 'aktif')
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
  ('LAP-006', 'USR-002', 'KAT-02', 'Tiang Listrik Miring', 'Jl. Pahlawan', 'pending')
ON CONFLICT (id_laporan) DO NOTHING;
