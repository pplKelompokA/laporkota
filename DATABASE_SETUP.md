# 🔧 Database Setup Guide

## Prerequisites
- MySQL Server running (gunakan XAMPP, WAMP, atau MySQL standalone)
- Port 3306 (default MySQL port)

## Step 1: Start MySQL Server

### Option A: XAMPP
1. Buka XAMPP Control Panel
2. Klik "Start" pada Apache dan MySQL
3. Verify: http://localhost/phpmyadmin

### Option B: Command Line
```bash
# Windows
net start MySQL80  # or your version

# macOS
brew services start mysql-server

# Linux
sudo service mysql start
```

## Step 2: Create Database & User

Buka terminal atau phpMyAdmin dan run:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS laporkota;

-- Use database
USE laporkota;

-- Create all tables
-- (Run the full laporkota.sql file)
```

### Via Command Line:
```bash
mysql -u root -p < database/laporkota.sql
```

### Via phpMyAdmin:
1. Go to http://localhost/phpmyadmin
2. Click "New"
3. Enter database name: `laporkota`
4. Click "Create"
5. Select `laporkota` database
6. Click "Import"
7. Upload `database/laporkota.sql`

## Step 3: Verify Database Connection

Test connection:
```bash
mysql -h localhost -u root -p laporkota -e "SELECT 1;"
```

Expected output:
```
+---+
| 1 |
+---+
| 1 |
+---+
```

## Step 4: Update .env (if needed)

Edit `.env` file:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password_here  # If you have password
DB_NAME=laporkota
PORT=5000
NODE_ENV=development
```

## Step 5: Seed Data (Optional)

Add sample data untuk testing dashboard:

```sql
USE laporkota;

-- Add sample categories
INSERT INTO kategori (id_kategori, nama_kategori, deskripsi_kategori, status_kategori) VALUES
('KAT001', 'Jalan Rusak', 'Laporan kerusakan jalan', 'aktif'),
('KAT002', 'Lampu Jalan', 'Laporan lampu jalan mati', 'aktif'),
('KAT003', 'Saluran Air', 'Laporan saluran air tersumbat', 'aktif'),
('KAT004', 'Taman Umum', 'Laporan kondisi taman', 'aktif'),
('KAT005', 'Tanda Lalu Lintas', 'Laporan tanda jalan', 'aktif');

-- Add sample reports
INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan, tanggal_laporan) VALUES
('LPR001', NULL, 'KAT001', 'Jalan Sudirman Berlubang', 'Jalan Sudirman, Kota', '-7.0123', '110.4567', 'menunggu', NOW() - INTERVAL 15 DAY),
('LPR002', NULL, 'KAT002', 'Lampu Jalan Mati di Perempatan', 'Perempatan Malioboro', '-7.0234', '110.4678', 'diverifikasi', NOW() - INTERVAL 10 DAY),
('LPR003', NULL, 'KAT003', 'Saluran Tersumbat Sampah', 'Jalan Ahmad Yani', '-7.0345', '110.4789', 'diproses', NOW() - INTERVAL 5 DAY),
('LPR004', NULL, 'KAT004', 'Taman Tidak Terawat', 'Taman Kota Baru', '-7.0456', '110.4890', 'selesai', NOW() - INTERVAL 2 DAY),
('LPR005', NULL, 'KAT005', 'Rambu Lalu Lintas Rusak', 'Jalan Gatot Subroto', '-7.0567', '110.4901', 'ditolak', NOW() - INTERVAL 1 DAY),
('LPR006', NULL, 'KAT001', 'Jalan Jend A Yani Retak', 'Jalan Jend A Yani', '-7.0678', '110.5012', 'menunggu', NOW() - INTERVAL 3 HOUR),
('LPR007', NULL, 'KAT002', 'Lampu Jalan Menyala Siang', 'Jalan Diponegoro', '-7.0789', '110.5123', 'diproses', NOW() - INTERVAL 1 HOUR),
('LPR008', NULL, 'KAT003', 'Genangan Air di Jalan', 'Jalan Sultan Agung', '-7.0890', '110.5234', 'menunggu', NOW());

-- Add sample votes/support
INSERT INTO dukungan_laporan (id_dukungan, id_laporan, id_user, created_at) VALUES
('DUK001', 'LPR001', NULL, NOW() - INTERVAL 14 DAY),
('DUK002', 'LPR001', NULL, NOW() - INTERVAL 13 DAY),
('DUK003', 'LPR001', NULL, NOW() - INTERVAL 12 DAY),
('DUK004', 'LPR003', NULL, NOW() - INTERVAL 4 DAY),
('DUK005', 'LPR003', NULL, NOW() - INTERVAL 3 DAY),
('DUK006', 'LPR003', NULL, NOW() - INTERVAL 2 DAY),
('DUK007', 'LPR003', NULL, NOW() - INTERVAL 1 DAY),
('DUK008', 'LPR003', NULL, NOW() - INTERVAL 6 HOUR),
('DUK009', 'LPR003', NULL, NOW() - INTERVAL 5 HOUR),
('DUK010', 'LPR003', NULL, NOW() - INTERVAL 4 HOUR),
('DUK011', 'LPR003', NULL, NOW() - INTERVAL 3 HOUR),
('DUK012', 'LPR003', NULL, NOW() - INTERVAL 2 HOUR),
('DUK013', 'LPR007', NULL, NOW() - INTERVAL 1 HOUR);

-- Add sample status history
INSERT INTO status_history (id_history, id_laporan, id_user, status, keterangan, changed_at) VALUES
('HST001', 'LPR001', NULL, 'menunggu', 'Laporan masuk', NOW() - INTERVAL 15 DAY),
('HST002', 'LPR002', NULL, 'menunggu', 'Laporan masuk', NOW() - INTERVAL 10 DAY),
('HST003', 'LPR002', NULL, 'diverifikasi', 'Laporan terverifikasi', NOW() - INTERVAL 9 DAY),
('HST004', 'LPR003', NULL, 'menunggu', 'Laporan masuk', NOW() - INTERVAL 5 DAY),
('HST005', 'LPR003', NULL, 'diverifikasi', 'Laporan terverifikasi', NOW() - INTERVAL 4 DAY),
('HST006', 'LPR003', NULL, 'diproses', 'Mulai diproses', NOW() - INTERVAL 3 DAY),
('HST007', 'LPR004', NULL, 'menunggu', 'Laporan masuk', NOW() - INTERVAL 2 DAY),
('HST008', 'LPR004', NULL, 'diverifikasi', 'Laporan terverifikasi', NOW() - INTERVAL 1 DAY),
('HST009', 'LPR004', NULL, 'selesai', 'Laporan selesai', NOW() - INTERVAL 12 HOUR);

-- Add sample comments
INSERT INTO komentar (id_komentar, id_laporan, id_user, isi_komentar, created_at) VALUES
('KOM001', 'LPR001', NULL, 'Ini sangat urgent!', NOW() - INTERVAL 14 DAY),
('KOM002', 'LPR001', NULL, 'Sudah terlalu lama tidak diperbaiki', NOW() - INTERVAL 13 DAY),
('KOM003', 'LPR003', NULL, 'Mohon segera ditangani', NOW() - INTERVAL 4 DAY),
('KOM004', 'LPR003', NULL, 'Terima kasih sudah diproses', NOW() - INTERVAL 2 DAY),
('KOM005', 'LPR004', NULL, 'Bagus! Sudah diperbaiki', NOW() - INTERVAL 1 DAY);
```

## Step 6: Restart Backend Server

```bash
# Stop server (Ctrl+C)
# Then restart
npm run dev
```

## Step 7: Test Dashboard

1. Go to http://localhost:3000/admin-dashboard
2. Check if data appears in Summary Cards
3. Verify charts display correctly

---

## ✅ Verification Checklist

- [ ] MySQL server running
- [ ] Database `laporkota` created
- [ ] All tables exist
- [ ] Sample data inserted (optional)
- [ ] Backend connects to database
- [ ] API returns data:
  ```bash
  curl http://localhost:5000/api/dashboard/statistics
  ```
- [ ] Dashboard displays data at http://localhost:3000/admin-dashboard

---

## 🔧 Troubleshooting

### "Can't add new command when connection is in closed state"
- MySQL server not running
- Credentials in .env are wrong
- Database doesn't exist

### "Access denied for user 'root'@'localhost'"
- Update DB_PASSWORD in .env
- Make sure MySQL user has permissions

### "Unknown database 'laporkota'"
- Create database: `CREATE DATABASE laporkota;`
- Or import SQL: `mysql -u root -p < database/laporkota.sql`

### Port 3306 already in use
- Another MySQL instance running
- Change port in .env or stop other instance

---

**Need Help?** Check QUICK_ACCESS.md for quick troubleshooting
