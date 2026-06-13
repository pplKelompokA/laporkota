-- ========================================
-- Database: laporkota
-- Sistem Pelaporan Kota
-- ========================================

-- Buat Database
DROP DATABASE IF EXISTS laporkota;
CREATE DATABASE laporkota;
USE laporkota;

-- ========================================
-- Tabel: laporan (Untuk Manajemen Laporan)
-- ========================================
CREATE TABLE IF NOT EXISTS laporan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(255) NOT NULL,
    deskripsi LONGTEXT,
    kategori VARCHAR(100) NOT NULL,
    status ENUM('Pending', 'Valid', 'Invalid') DEFAULT 'Pending',
    tanggal DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kategori (kategori),
    INDEX idx_status (status),
    INDEX idx_tanggal (tanggal)
);

-- ========================================
-- Tabel: laporan_admin (Untuk Admin Dashboard)
-- ========================================
CREATE TABLE IF NOT EXISTS laporan_admin (
    _id VARCHAR(50) PRIMARY KEY,
    judul VARCHAR(255) NOT NULL,
    status ENUM('Menunggu', 'Diproses', 'Selesai', 'Ditolak') DEFAULT 'Menunggu',
    kategori VARCHAR(100) NOT NULL,
    tanggal DATETIME DEFAULT CURRENT_TIMESTAMP,
    votes INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kategori (kategori),
    INDEX idx_status (status),
    INDEX idx_votes (votes)
);

-- ========================================
-- Dummy Data: laporan_admin (Admin Dashboard)
-- ========================================
INSERT INTO laporan_admin (_id, judul, kategori, status, tanggal, votes) VALUES
('1', 'Jalan Berlubang di Jalan Merdeka', 'Jalan Rusak', 'Menunggu', '2026-01-05', 45),
('2', 'Lampu Jalan Mati di Depan Taman', 'Lampu Mati', 'Diproses', '2026-01-12', 38),
('3', 'Tumpukan Sampah di Pinggir Jalan', 'Sampah', 'Selesai', '2026-01-20', 20),
('4', 'Banjir di Jalan Sudirman', 'Banjir', 'Ditolak', '2026-01-28', 10),
('5', 'Vandalisme di Taman Kota', 'Vandalisme', 'Menunggu', '2026-02-03', 31),
('6', 'Jalan Rusak di Kota Tua', 'Jalan Rusak', 'Selesai', '2026-02-14', 27),
('7', 'Trotoar Tidak Rata di Pusat', 'Sampah', 'Diproses', '2026-02-22', 19),
('8', 'Lampu Taman Mati', 'Lampu Mati', 'Menunggu', '2026-03-01', 15),
('9', 'Saluran Air Tersumbat', 'Banjir', 'Selesai', '2026-03-10', 22),
('10', 'Pohon Tumbang di Tepi Jalan', 'Lainnya', 'Ditolak', '2026-03-18', 8),
('11', 'Jembatan Rusak Parah', 'Jalan Rusak', 'Selesai', '2026-04-02', 33),
('12', 'Tanda Jalan Hilang', 'Vandalisme', 'Menunggu', '2026-04-15', 17),
('13', 'Sampah Plastik Berserakan', 'Sampah', 'Diproses', '2026-04-25', 12),
('14', 'Tiang Listrik Miring', 'Lampu Mati', 'Selesai', '2026-05-08', 29),
('15', 'Rumput Liar Tumbuh', 'Banjir', 'Menunggu', '2026-05-19', 41),
('16', 'Halte Bus Rusak', 'Jalan Rusak', 'Ditolak', '2026-05-27', 6),
('17', 'Cat Jalan Luntur', 'Lainnya', 'Selesai', '2026-06-06', 14),
('18', 'Bangku Taman Patah', 'Sampah', 'Diproses', '2026-06-14', 23),
('19', 'Pencemaran Air Kolam', 'Vandalisme', 'Menunggu', '2026-06-23', 36),
('20', 'Jalan Berlumpur Berat', 'Jalan Rusak', 'Selesai', '2026-07-04', 18);

-- ========================================
-- Dummy Data: laporan (Manajemen Laporan)
-- ========================================
INSERT INTO laporan (judul, deskripsi, kategori, status, tanggal) VALUES
('Jalan Berlubang di Jalan Merdeka', 'Terdapat lubang besar di tengah jalan', 'Infrastruktur', 'Valid', '2026-01-05'),
('Lampu Jalan Mati', 'Lampu penerangan jalan rusak di depan taman', 'Fasilitas Umum', 'Valid', '2026-01-12'),
('Tumpukan Sampah', 'Sampah menumpuk di pinggir jalan yang tidak diangkut', 'Lingkungan', 'Pending', '2026-01-20'),
('Banjir di Jalan Sudirman', 'Area jalan terendam air saat hujan', 'Infrastruktur', 'Valid', '2026-01-28'),
('Vandalisme di Taman', 'Kursi taman rusak dan ada coretan grafiti', 'Lingkungan', 'Pending', '2026-02-03'),
('Jalan Rusak di Kota Tua', 'Aspal jalan pecah-pecah di area pusat kota', 'Infrastruktur', 'Valid', '2026-02-14'),
('Trotoar Tidak Rata', 'Trotoar berlubang menyebabkan bahaya pengunjung', 'Fasilitas Umum', 'Invalid', '2026-02-22'),
('Lampu Taman Mati', 'Lampu dekoratif di taman utama tidak berfungsi', 'Fasilitas Umum', 'Pending', '2026-03-01'),
('Saluran Air Tersumbat', 'Saluran drainase tidak mengalir dengan baik', 'Infrastruktur', 'Valid', '2026-03-10'),
('Pohon Tumbang', 'Pohon tumbuh di tepi jalan yang mengganggu lalulintas', 'Lingkungan', 'Pending', '2026-03-18'),
('Jembatan Rusak', 'Jembatan penyeberangan menunjukkan tanda-tanda kerusakan', 'Infrastruktur', 'Valid', '2026-04-02'),
('Tanda Jalan Hilang', 'Tanda lalu lintas hilang di persimpangan utama', 'Fasilitas Umum', 'Pending', '2026-04-15'),
('Sampah Plastik', 'Sampah plastik berserakan di taman publik', 'Lingkungan', 'Invalid', '2026-04-25'),
('Tiang Listrik Miring', 'Tiang listrik miring dan berbahaya', 'Infrastruktur', 'Valid', '2026-05-08'),
('Rumput Liar', 'Rumput liar tumbuh di tepi jalan yang tidak rapi', 'Lingkungan', 'Pending', '2026-05-19'),
('Halte Rusak', 'Halte bus mengalami kerusakan pada atapnya', 'Fasilitas Umum', 'Valid', '2026-05-27'),
('Cat Jalan Luntur', 'Marka jalan sudah pudar dan tidak terlihat jelas', 'Infrastruktur', 'Pending', '2026-06-06'),
('Bangku Taman Rusak', 'Bangku taman untuk istirahat sudah patah', 'Fasilitas Umum', 'Invalid', '2026-06-14'),
('Pencemaran Air', 'Air di kolam taman berubah warna yang mencurigakan', 'Lingkungan', 'Valid', '2026-06-23'),
('Jalan Berlumpur', 'Jalan di area perumahan berlumpur ketika hujan', 'Infrastruktur', 'Pending', '2026-07-04');

-- ========================================
-- Verifikasi Data
-- ========================================
SELECT '=== LAPORAN ADMIN ===' AS info;
SELECT COUNT(*) as total FROM laporan_admin;
SELECT status, COUNT(*) as jumlah FROM laporan_admin GROUP BY status;
SELECT kategori, COUNT(*) as jumlah FROM laporan_admin GROUP BY kategori;

SELECT '=== LAPORAN MANAJEMEN ===' AS info;
SELECT COUNT(*) as total FROM laporan;
SELECT status, COUNT(*) as jumlah FROM laporan GROUP BY status;
SELECT kategori, COUNT(*) as jumlah FROM laporan GROUP BY kategori;
