-- ============================================================
-- Migration: create_users_roles.sql
-- Deskripsi: Tabel roles dan users untuk sistem autentikasi
--            LaporKota (Admin & Petugas login via email+password)
-- ============================================================

-- ── 1. Tabel roles ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS roles (
  id_role VARCHAR(50) PRIMARY KEY,
  nama_role VARCHAR(50) NOT NULL UNIQUE
);

-- Seed data roles (Disamakan dengan format seed.sql asli)
INSERT IGNORE INTO roles (id_role, nama_role) VALUES
  ('ROLE-01', 'masyarakat'),
  ('ROLE-02', 'petugas'),
  ('ROLE-03', 'admin');

-- ── 2. Tabel users ─────────────────────────────────────────
CREATE TABLE IF NOT EXISTS users (
  id_user VARCHAR(50) PRIMARY KEY,
  id_role VARCHAR(50) NOT NULL,
  nama VARCHAR(100) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  no_hp VARCHAR(20) NULL,
  alamat VARCHAR(255) NULL,
  status_akun VARCHAR(20) DEFAULT 'aktif',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  FOREIGN KEY (id_role) REFERENCES roles(id_role)
);

-- Index untuk mempercepat query login (lookup by email)
CREATE INDEX idx_users_email
  ON users (email);

CREATE INDEX idx_users_role
  ON users (id_role, status_akun);

-- ── 3. Seed: akun admin default ────────────────────────────
-- Password: Admin@1234  (bcrypt hash, ganti setelah deploy!)
-- Hash dibuat dengan: bcrypt.hashSync('Admin@1234', 10)
INSERT IGNORE INTO users
  (id_user, id_role, nama, email, password, status_akun)
VALUES (
  'USR-ADMIN-001',
  'ROLE-03',
  'Admin01',
  'admin01@laporkota.id',
  '$2b$10$X9z5v1Q3rLmKp7YnWdHsOuN8eVgTJkC4iBxFqAoMsPlDhRwZuEy0.',
  'aktif'
);