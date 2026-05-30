-- Insert sample roles
INSERT INTO roles (id_role, nama_role) VALUES 
('ROLE_ADMIN', 'Administrator'),
('ROLE_USER', 'User Masyarakat');

-- Insert sample categories
INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES 
('KAT_INFRA', 'Infrastruktur', 'Laporan mengenai jalan rusak, jembatan, dan infrastruktur publik', 'aktif'),
('KAT_KEBERSIHAN', 'Kebersihan', 'Laporan mengenai sampah menumpuk, area kotor, dan kebersihan lingkungan', 'aktif'),
('KAT_KEAMANAN', 'Keamanan', 'Laporan mengenai kejahatan, keamanan publik, dan insiden keamanan', 'aktif'),
('KAT_BENCANA', 'Bencana', 'Laporan mengenai banjir, gempa, dan bencana alam lainnya', 'aktif'),
('KAT_FASILITAS', 'Fasilitas Umum', 'Laporan mengenai lampu jalan mati, water fountain rusak, dan fasilitas publik lainnya', 'aktif');

-- Insert sample users
INSERT INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun) VALUES 
('USER_ADMIN001', 'ROLE_ADMIN', 'Admin Dashboard', 'admin@laporkota.com', 'admin123', '081234567890', 'Kantor Pemerintah', 'aktif'),
('USER_001', 'ROLE_USER', 'Budi Santoso', 'budi@email.com', 'user123', '082345678901', 'Jl. Merdeka No. 123', 'aktif'),
('USER_002', 'ROLE_USER', 'Siti Nurhaliza', 'siti@email.com', 'user123', '082456789012', 'Jl. Sudirman No. 45', 'aktif');

-- Insert sample laporan
INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan) VALUES 
('LPR_001', 'USER_001', 'KAT_INFRA', 'Jalan rusak parah di depan sekolah', 'Jl. Pendidikan No. 10', -6.2088, 106.8456, 'diproses', '2024-04-15 08:30:00'),
('LPR_002', 'USER_002', 'KAT_KEBERSIHAN', 'Sampah menumpuk di area terminal bus', 'Terminal Bus Pusat', -6.1875, 106.8320, 'menunggu', '2024-04-16 10:15:00'),
('LPR_003', 'USER_001', 'KAT_FASILITAS', 'Lampu jalan mati di Jl. Imam Bonjol', 'Jl. Imam Bonjol', -6.1957, 106.8291, 'selesai', '2024-04-14 14:45:00'),
('LPR_004', 'USER_002', 'KAT_BENCANA', 'Banjir di daerah kelurahan maju', 'Kl. Maju Jaya', -6.1732, 106.8574, 'diproses', '2024-04-16 06:00:00'),
('LPR_005', 'USER_001', 'KAT_KEAMANAN', 'Ada lubang di tengah jalan terasa berbahaya', 'Jl. Ahmad Yani', -6.1654, 106.8234, 'menunggu', '2024-04-17 11:20:00');
