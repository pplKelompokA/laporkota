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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (id_role) REFERENCES roles(id_role)
);

-- KATEGORI
CREATE TABLE IF NOT EXISTS kategori (
  id_kategori VARCHAR(50) PRIMARY KEY,
  nama_kategori VARCHAR(100),
  deskripsi_kategori VARCHAR(255),
  status_kategori VARCHAR(20),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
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
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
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

-- NOTIFICATIONS (extended version with boolean status)
CREATE TABLE IF NOT EXISTS notifications (
  id_notifikasi  VARCHAR(50)  PRIMARY KEY,
  id_user        VARCHAR(50)  NOT NULL,
  id_laporan     VARCHAR(50)  NULL,
  judul_notifikasi VARCHAR(100) NOT NULL,
  pesan          VARCHAR(255) NOT NULL,
  jenis_notifikasi VARCHAR(50) DEFAULT 'laporan_baru',
  status_baca    BOOLEAN      DEFAULT FALSE,
  created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (id_user)    REFERENCES users(id_user)    ON DELETE CASCADE,
  FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications (id_user, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications (id_user, status_baca);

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

-- LOGIN LOGS
CREATE TABLE IF NOT EXISTS login_logs (
  id_log        VARCHAR(50)  PRIMARY KEY,
  id_user       VARCHAR(50)  NULL,
  email         VARCHAR(100) NOT NULL,
  status        VARCHAR(20)  NOT NULL,
  alasan_gagal  VARCHAR(50)  NULL,
  ip_address    VARCHAR(50)  NULL,
  user_agent    VARCHAR(255) NULL,
  created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE SET NULL
);
