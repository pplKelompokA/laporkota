CREATE DATABASE IF NOT EXISTS laporkota;
USE laporkota;

-- ROLES
CREATE TABLE roles (
  id_role VARCHAR(50) PRIMARY KEY,
  nama_role VARCHAR(50)
);

INSERT INTO roles (id_role, nama_role)
  VALUES
  ('ROLE-WARGA', 'Warga'),
  ('ROLE-PETUGAS', 'Petugas');

-- USERS
CREATE TABLE users (
  id_user VARCHAR(50) PRIMARY KEY,
  id_role VARCHAR(50),
  nama VARCHAR(100),
  email VARCHAR(100),
  password VARCHAR(255),
  no_hp VARCHAR(20),
  alamat VARCHAR(255),
  status_akun VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_role) REFERENCES roles(id_role)
);

INSERT INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun)
  VALUES
  ('USR-WARGA-001', 'ROLE-WARGA', 'Budi Warga', 'budiwarga@mail.com', '123456', '081111111111', 'Jakarta', 'aktif'),
  ('USR-PETUGAS-001', 'ROLE-PETUGAS', 'Rafayel Salihin', 'rafayel@mail.com', '123456', '082222222222', 'Jakarta', 'aktif'),
  ('USR-PETUGAS-002', 'ROLE-PETUGAS', 'Andi Pratama', 'andi@mail.com', '123456', '083333333333', 'Jakarta', 'aktif');

-- KATEGORI
CREATE TABLE kategori (
  id_kategori VARCHAR(50) PRIMARY KEY,
  nama_kategori VARCHAR(100),
  deskripsi_kategori VARCHAR(255),
  status_kategori VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori)
    VALUES
    ('KAT-001', 'Kebersihan & Sampah', 'Laporan kebersihan dan sampah', 'aktif'),
    ('KAT-002', 'Infrastruktur Jalan', 'Laporan jalan dan fasilitas jalan', 'aktif'),
    ('KAT-003', 'Drainase & Sanitasi', 'Laporan drainase dan sanitasi', 'aktif'),
    ('KAT-004', 'Taman & Fasilitas', 'Laporan taman dan fasilitas umum', 'aktif');

-- LAPORAN (CORE)
CREATE TABLE laporan (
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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (id_user) REFERENCES users(id_user),
  FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori)
);

INSERT INTO laporan (
  id_laporan,
  id_user,
  id_kategori,
  judul_laporan,
  lokasi_alamat,
  latitude,
  longitude,
  status_laporan,
  tanggal_laporan
)
VALUES
(
  'LAP-001',
  'USR-WARGA-001',
  'KAT-001',
  'Tempat sampah umum di Pasar Minggu penuh dan tidak diangkut',
  'Kec. Pasar Minggu',
  -6.2841,
  106.8446,
  'todo',
  NOW()
),
(
  'LAP-002',
  'USR-WARGA-001',
  'KAT-004',
  'Taman bermain anak di RW 07 rusak, ayunan dan perosotan patah',
  'Kec. Kebayoran',
  -6.2442,
  106.7821,
  'todo',
  NOW()
),
(
  'LAP-003',
  'USR-WARGA-001',
  'KAT-002',
  'Jalan berlubang di Jl. Sudirman No. 45 membahayakan pengendara',
  'Kec. Menteng',
  -6.1944,
  106.8229,
  'in_progress',
  NOW()
),
(
  'LAP-004',
  'USR-WARGA-001',
  'KAT-003',
  'Saluran drainase tersumbat di Gang Mawar menyebabkan banjir kecil',
  'Kec. Pasar Minggu',
  -6.2900,
  106.8100,
  'selesai',
  NOW()
);

-- FOTO LAPORAN
CREATE TABLE foto_laporan (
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
CREATE TABLE komentar (
  id_komentar VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  isi_komentar VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- NOTIFIKASI
CREATE TABLE notifikasi (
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
CREATE TABLE verifikasi_laporan (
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
CREATE TABLE penugasan (
  id_penugasan VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  tanggal_claim TIMESTAMP,
  status_penugasan VARCHAR(20),
  catatan_petugas VARCHAR(255),

  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

INSERT INTO penugasan (
  id_penugasan,
  id_laporan,
  id_user,
  tanggal_claim,
  status_penugasan,
  catatan_petugas
)
VALUES
(
  'PNG-001',
  'LAP-003',
  'USR-PETUGAS-002',
  NOW(),
  'in_progress',
  'Sedang dikerjakan petugas'
),
(
  'PNG-002',
  'LAP-004',
  'USR-PETUGAS-002',
  NOW(),
  'selesai',
  'Tugas selesai ditangani'
);

-- DUKUNGAN LAPORAN (LIKE / SUPPORT)
CREATE TABLE dukungan_laporan (
  id_dukungan VARCHAR(50) PRIMARY KEY,
  id_laporan VARCHAR(50),
  id_user VARCHAR(50),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan),
  FOREIGN KEY (id_user) REFERENCES users(id_user)
);

-- STATUS HISTORY
CREATE TABLE status_history (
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
CREATE TABLE export_log (
  id_export VARCHAR(50) PRIMARY KEY,
  id_user VARCHAR(50),
  format_export VARCHAR(20),
  filter_kategori VARCHAR(100),
  filter_status VARCHAR(50),
  tanggal_export TIMESTAMP,

  FOREIGN KEY (id_user) REFERENCES users(id_user)
);