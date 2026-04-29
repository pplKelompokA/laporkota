-- SEED DATA untuk testing endpoint POST laporan

-- 1. Roles
INSERT INTO roles (id_role, nama_role) VALUES
  ('ROLE-01', 'masyarakat'),
  ('ROLE-02', 'petugas'),
  ('ROLE-03', 'admin')
ON CONFLICT (id_role) DO NOTHING;

-- 2. Users
INSERT INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun) VALUES
  ('USR-001', 'ROLE-01', 'Budi Santoso', 'budi@mail.com', 'hashedpassword123', '08123456789', 'Jl. Mawar No.1, Jakarta', 'aktif'),
  ('USR-002', 'ROLE-01', 'Siti Rahayu', 'siti@mail.com', 'hashedpassword456', '08987654321', 'Jl. Melati No.5, Bandung', 'aktif')
ON CONFLICT (id_user) DO NOTHING;

-- 3. Kategori
INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES
  ('KAT-01', 'Infrastruktur', 'Masalah jalan, jembatan, trotoar', 'aktif'),
  ('KAT-02', 'Penerangan', 'Masalah lampu jalan dan penerangan umum', 'aktif'),
  ('KAT-03', 'Kebersihan', 'Masalah sampah dan kebersihan lingkungan', 'aktif'),
  ('KAT-04', 'Drainase', 'Masalah saluran air dan banjir', 'aktif'),
  ('KAT-05', 'Fasilitas Umum', 'Masalah taman, halte, dan fasilitas publik', 'aktif')
ON CONFLICT (id_kategori) DO NOTHING;
