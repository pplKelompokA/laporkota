-- SEED DATA untuk testing endpoint POST laporan

-- 1. Roles
INSERT IGNORE INTO roles (id_role, nama_role) VALUES
  ('ROLE-01', 'masyarakat'),
  ('ROLE-02', 'petugas'),
  ('ROLE-03', 'admin');

-- 2. Users
INSERT IGNORE INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun) VALUES
  ('USR-001', 'ROLE-01', 'Budi Santoso', 'budi@mail.com', 'hashedpassword123', '08123456789', 'Jl. Mawar No.1, Jakarta', 'aktif'),
  ('USR-002', 'ROLE-01', 'Siti Rahayu', 'siti@mail.com', 'hashedpassword456', '08987654321', 'Jl. Melati No.5, Bandung', 'aktif');

-- 3. Kategori
INSERT IGNORE INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES
  ('KAT-01', 'Infrastruktur', 'Masalah jalan, jembatan, trotoar', 'aktif'),
  ('KAT-02', 'Penerangan', 'Masalah lampu jalan dan penerangan umum', 'aktif'),
  ('KAT-03', 'Kebersihan', 'Masalah sampah dan kebersihan lingkungan', 'aktif'),
  ('KAT-04', 'Drainase', 'Masalah saluran air dan banjir', 'aktif'),
  ('KAT-05', 'Fasilitas Umum', 'Masalah taman, halte, dan fasilitas publik', 'aktif');

-- 4. Laporan (5 data, 2 hari lalu s/d hari ini)
INSERT IGNORE INTO laporan
  (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan)
VALUES
  ('RPT-001', 'USR-001', 'KAT-01', 'Jalan berlubang di depan pasar',     'Jl. Sudirman No.12, Jakarta',   -6.2000, 106.8166, 'selesai',  '2026-04-30 08:15:00'),
  ('RPT-002', 'USR-002', 'KAT-03', 'Tumpukan sampah tidak diangkut',     'Jl. Gatot Subroto No.5, Jakarta', -6.2088, 106.8456, 'diproses', '2026-04-30 14:30:00'),
  ('RPT-003', 'USR-001', 'KAT-02', 'Lampu jalan mati sudah seminggu',    'Jl. Kebon Jeruk No.8, Jakarta',   -6.1944, 106.7829, 'menunggu', '2026-05-01 09:00:00'),
  ('RPT-004', 'USR-002', 'KAT-04', 'Saluran air mampet menyebabkan banjir', 'Jl. Mangga Dua No.3, Jakarta', -6.1333, 106.8167, 'ditolak',  '2026-05-01 16:45:00'),
  ('RPT-005', 'USR-001', 'KAT-05', 'Kursi taman rusak dan berbahaya',    'Jl. Monas No.1, Jakarta',         -6.1754, 106.8272, 'menunggu', '2026-05-02 07:20:00');

--
INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan) 
VALUES 
('RPT-004', 'USR-001', 'KAT-001', 'Pohon Tumbang Menutupi Jalan Raya', 'Jl. Sudirman, Tangerang', -6.178306, 106.631889, 'menunggu', '2026-05-03 08:15:00'),
('RPT-005', 'USR-001', 'KAT-002', 'Halte Bus Poris Plawad Rusak', 'Terminal Poris Plawad, Tangerang', -6.173800, 106.654300, 'diproses', '2026-05-03 10:30:00'),
('RPT-006', 'USR-001', 'KAT-003', 'Tumpukan Sampah Menutup Akses Pasar', 'Kawasan Pasar Lama, Tangerang', -6.170600, 106.631700, 'selesai', '2026-05-03 12:45:00');

INSERT INTO foto_laporan (id_foto, id_laporan, id_user, file_path, jenis_foto) 
VALUES 
('FTO-004', 'RPT-004', 'USR-001', 'http://localhost:5000/uploads/1777688181824-136548250.jpg', 'bukti_awal'),
('FTO-005', 'RPT-005', 'USR-001', 'http://localhost:5000/uploads/1777688321554-597987.jpg', 'bukti_awal'),
('FTO-006', 'RPT-006', 'USR-001', 'http://localhost:5000/uploads/1777688688146-988589931.png', 'bukti_awal');