-- ============================================================
-- Migration: create_login_logs.sql
-- Deskripsi: Tabel log aktivitas login semua pengguna sistem
-- ============================================================

CREATE TABLE IF NOT EXISTS login_logs (
  id_log         VARCHAR(50)   PRIMARY KEY,

  -- id_user nullable: login bisa gagal karena email tidak ditemukan
  id_user        VARCHAR(50)   NULL,

  -- Email yang digunakan saat percobaan login
  email          VARCHAR(100)  NOT NULL,

  -- Status hasil login
  status         ENUM('berhasil', 'gagal') NOT NULL,

  -- Alasan gagal (NULL jika berhasil)
  alasan_gagal   ENUM(
    'email_tidak_ditemukan',
    'password_salah',
    'akun_nonaktif',
    'role_tidak_valid'
  ) NULL DEFAULT NULL,

  -- Metadata request
  ip_address     VARCHAR(50)   NULL,
  user_agent     VARCHAR(255)  NULL,

  created_at     TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,

  FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE SET NULL
);

-- Index untuk mempercepat query filter & statistik
CREATE INDEX IF NOT EXISTS idx_login_logs_user
  ON login_logs (id_user, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_login_logs_status
  ON login_logs (status, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_login_logs_date
  ON login_logs (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_login_logs_email
  ON login_logs (email, created_at DESC);