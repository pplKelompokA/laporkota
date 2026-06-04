-- Seed Data for LaporKota Testing
-- This file contains 3 categories and 25+ dummy reports

USE laporkota;

-- ============================================
-- INSERT ROLES (if not exists)
-- ============================================
INSERT IGNORE INTO roles (id_role, nama_role) VALUES
('ROLE_ADMIN', 'Administrator'),
('ROLE_USER', 'User');

-- ============================================
-- INSERT USERS (if not exists)
-- ============================================
INSERT IGNORE INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun) VALUES
('USR_ADMIN001', 'ROLE_ADMIN', 'Admin LaporKota', 'admin@laporkota.com', '$2b$10$hashedpassword', '08123456789', 'Jakarta Pusat', 'aktif'),
('USR_USER001', 'ROLE_USER', 'Budi Santoso', 'budi@example.com', '$2b$10$hashedpassword', '08987654321', 'Jakarta Selatan', 'aktif'),
('USR_USER002', 'ROLE_USER', 'Siti Nurhaliza', 'siti@example.com', '$2b$10$hashedpassword', '08555666777', 'Jakarta Timur', 'aktif');

-- ============================================
-- CLEAR EXISTING CATEGORIES (OPTIONAL)
-- ============================================
-- Uncomment if you want to clear old categories
-- DELETE FROM kategori;

-- ============================================
-- INSERT CATEGORIES (User-specified)
-- ============================================
INSERT IGNORE INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES
('KAT_INFRA', 'Infrastruktur', 'Laporan tentang kerusakan infrastruktur jalan, jembatan, dan bangunan publik', 'aktif'),
('KAT_FASIL', 'Fasilitas Umum', 'Laporan tentang kerusakan fasilitas umum seperti lampu jalan, air bersih, dan tempat sampah', 'aktif'),
('KAT_UTILI', 'Utilitas Kota', 'Laporan tentang utilitas kota seperti drainase, pipa air, dan saluran listrik', 'aktif');

-- ============================================
-- INSERT DUMMY REPORTS (25+)
-- Status: menunggu (10), diproses (8), selesai (7)
-- ============================================

-- MENUNGGU (Pending) - 10 reports
INSERT IGNORE INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan, created_at) VALUES
('LPR_001', 'USR_USER001', 'KAT_INFRA', 'Jalan Berlubang di Jl. Merdeka', 'Jl. Merdeka No. 10, Jakarta Pusat', -6.1753, 106.8249, 'menunggu', NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 5 DAY),
('LPR_002', 'USR_USER002', 'KAT_FASIL', 'Lampu Jalan Mati di Perempatan', 'Perempatan Sudirman-Thamrin, Jakarta Pusat', -6.1905, 106.8212, 'menunggu', NOW() - INTERVAL 4 DAY, NOW() - INTERVAL 4 DAY),
('LPR_003', 'USR_USER001', 'KAT_UTILI', 'Drainase Tersumbat di Jl. Gatot Subroto', 'Jl. Gatot Subroto Km. 1, Jakarta Selatan', -6.2256, 106.8004, 'menunggu', NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 3 DAY),
('LPR_004', 'USR_USER002', 'KAT_INFRA', 'Kerusakan Trotoar di Jl. Ahmad Yani', 'Jl. Ahmad Yani, Jakarta Timur', -6.2100, 106.8700, 'menunggu', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 2 DAY),
('LPR_005', 'USR_USER001', 'KAT_FASIL', 'Tempat Sampah Penuh di Taman Kota', 'Taman Mini Indonesia Indah, Jakarta Timur', -6.2900, 106.8950, 'menunggu', NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 1 DAY),
('LPR_006', 'USR_USER002', 'KAT_UTILI', 'Pipa Air Bocor di Jl. Kalibaru Timur', 'Jl. Kalibaru Timur, Jakarta Barat', -6.1200, 106.7600, 'menunggu', NOW(), NOW()),
('LPR_007', 'USR_USER001', 'KAT_INFRA', 'Bahu Jalan Amblas di Jl. Hayam Wuruk', 'Jl. Hayam Wuruk, Jakarta Barat', -6.1450, 106.7850, 'menunggu', NOW(), NOW()),
('LPR_008', 'USR_USER002', 'KAT_FASIL', 'Genangan Air di Persimpangan Jl. Bekasi', 'Jl. Bekasi Raya, Jakarta Timur', -6.1800, 106.9000, 'menunggu', NOW(), NOW()),
('LPR_009', 'USR_USER001', 'KAT_UTILI', 'Kabel Listrik Tergantung Berbahaya', 'Jl. Supratman, Jakarta Selatan', -6.2450, 106.8100, 'menunggu', NOW(), NOW()),
('LPR_010', 'USR_USER002', 'KAT_INFRA', 'Aspal Jalan Pecah di Jl. Dipati Ukur', 'Jl. Dipati Ukur, Jakarta Selatan', -6.2580, 106.7950, 'menunggu', NOW(), NOW());

-- DIPROSES (In Progress) - 8 reports
INSERT IGNORE INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan, tanggal_verifikasi, created_at) VALUES
('LPR_011', 'USR_USER001', 'KAT_FASIL', 'Perbaikan Lampu Jalan di Jl. Pemuda', 'Jl. Pemuda, Jakarta Pusat', -6.1650, 106.8300, 'diproses', NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 9 DAY, NOW() - INTERVAL 10 DAY),
('LPR_012', 'USR_USER002', 'KAT_UTILI', 'Perbaikan Drainase Jl. Rasuna Said', 'Jl. Rasuna Said Kav. 1, Jakarta Selatan', -6.2165, 106.8262, 'diproses', NOW() - INTERVAL 8 DAY, NOW() - INTERVAL 7 DAY, NOW() - INTERVAL 8 DAY),
('LPR_013', 'USR_USER001', 'KAT_INFRA', 'Pengurugan Lubang Jalan Jl. Kuningan', 'Jl. Kuningan, Jakarta Selatan', -6.2200, 106.8200, 'diproses', NOW() - INTERVAL 6 DAY, NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 6 DAY),
('LPR_014', 'USR_USER002', 'KAT_FASIL', 'Pembersihan Tempat Sampah Umum', 'Kawasan Blok A, Jakarta Timur', -6.2850, 106.9000, 'diproses', NOW() - INTERVAL 7 DAY, NOW() - INTERVAL 6 DAY, NOW() - INTERVAL 7 DAY),
('LPR_015', 'USR_USER001', 'KAT_UTILI', 'Perbaikan Saluran Air Hujan', 'Jl. Cikini Raya, Jakarta Pusat', -6.1900, 106.8150, 'diproses', NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 4 DAY, NOW() - INTERVAL 5 DAY),
('LPR_016', 'USR_USER002', 'KAT_INFRA', 'Perbaikan Trotoar Retak', 'Jl. Benda, Jakarta Selatan', -6.2700, 106.7800, 'diproses', NOW() - INTERVAL 4 DAY, NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 4 DAY),
('LPR_017', 'USR_USER001', 'KAT_FASIL', 'Perbaikan Pompa Air Taman Kota', 'Taman Srengseng, Jakarta Barat', -6.1700, 106.7500, 'diproses', NOW() - INTERVAL 3 DAY, NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 3 DAY),
('LPR_018', 'USR_USER002', 'KAT_UTILI', 'Perbaikan Kabel Listrik Berusia Tua', 'Jl. Raden Saleh, Jakarta Pusat', -6.1750, 106.8200, 'diproses', NOW() - INTERVAL 2 DAY, NOW() - INTERVAL 1 DAY, NOW() - INTERVAL 2 DAY);

-- SELESAI (Completed) - 7 reports
INSERT IGNORE INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan, tanggal_verifikasi, tanggal_selesai, created_at) VALUES
('LPR_019', 'USR_USER001', 'KAT_INFRA', 'Perbaikan Jalan Berlubang Selesai', 'Jl. Panglima Polim, Jakarta Selatan', -6.2350, 106.7850, 'selesai', NOW() - INTERVAL 30 DAY, NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 15 DAY, NOW() - INTERVAL 30 DAY),
('LPR_020', 'USR_USER002', 'KAT_FASIL', 'Lampu Jalan Diganti Selesai', 'Jl. Matraman Raya, Jakarta Timur', -6.1900, 106.8500, 'selesai', NOW() - INTERVAL 25 DAY, NOW() - INTERVAL 23 DAY, NOW() - INTERVAL 10 DAY, NOW() - INTERVAL 25 DAY),
('LPR_021', 'USR_USER001', 'KAT_UTILI', 'Drainase Dibersihkan Selesai', 'Jl. Tomang Raya, Jakarta Barat', -6.1400, 106.7700, 'selesai', NOW() - INTERVAL 20 DAY, NOW() - INTERVAL 18 DAY, NOW() - INTERVAL 12 DAY, NOW() - INTERVAL 20 DAY),
('LPR_022', 'USR_USER002', 'KAT_INFRA', 'Penggantian Aspal Jalan Selesai', 'Jl. Kaliurang, Jakarta Selatan', -6.2500, 106.7700, 'selesai', NOW() - INTERVAL 28 DAY, NOW() - INTERVAL 26 DAY, NOW() - INTERVAL 8 DAY, NOW() - INTERVAL 28 DAY),
('LPR_023', 'USR_USER001', 'KAT_FASIL', 'Pembersihan Area Umum Selesai', 'Kawasan Blok B, Jakarta Timur', -6.2900, 106.8800, 'selesai', NOW() - INTERVAL 15 DAY, NOW() - INTERVAL 13 DAY, NOW() - INTERVAL 5 DAY, NOW() - INTERVAL 15 DAY),
('LPR_024', 'USR_USER002', 'KAT_UTILI', 'Perbaikan Saluran Air Selesai', 'Jl. Wahid Hasyim, Jakarta Pusat', -6.1850, 106.8100, 'selesai', NOW() - INTERVAL 18 DAY, NOW() - INTERVAL 16 DAY, NOW() - INTERVAL 7 DAY, NOW() - INTERVAL 18 DAY),
('LPR_025', 'USR_USER001', 'KAT_INFRA', 'Perbaikan Trotoar Rusak Selesai', 'Jl. Iskandarsyah, Jakarta Selatan', -6.2450, 106.7950, 'selesai', NOW() - INTERVAL 22 DAY, NOW() - INTERVAL 20 DAY, NOW() - INTERVAL 6 DAY, NOW() - INTERVAL 22 DAY);

-- ============================================
-- SUMMARY
-- ============================================
-- Categories: 3 (Infrastruktur, Fasilitas Umum, Utilitas Kota)
-- Total Reports: 25
-- - Menunggu (Pending): 10
-- - Diproses (In Progress): 8
-- - Selesai (Completed): 7
-- Users: 3 (1 Admin, 2 Regular Users)
-- ============================================
