# 📋 Panduan Lengkap Dashboard Admin Pelaporan Kota

## 🎯 Daftar Isi
1. [Setup Database](#setup-database)
2. [Konfigurasi Backend](#konfigurasi-backend)
3. [Konfigurasi Frontend](#konfigurasi-frontend)
4. [Menjalankan Aplikasi](#menjalankan-aplikasi)
5. [Fitur-Fitur](#fitur-fitur)
6. [Troubleshooting](#troubleshooting)

---

## 📊 Setup Database

### Langkah 1: Buka phpMyAdmin
1. Pastikan XAMPP sudah running (Apache & MySQL)
2. Buka browser: `http://localhost/phpmyadmin`
3. Login dengan user `root` (password kosong)

### Langkah 2: Import SQL Script
1. Klik tab **"Import"**
2. Pilih file `database/setup.sql` dari folder project
3. Klik **"Go"** untuk execute script
4. Database `laporkota` akan dibuat otomatis dengan tabel dan dummy data

### Langkah 3: Verifikasi Database
```bash
# Di terminal, akses MySQL:
mysql -u root -p

# Query untuk cek database:
USE laporkota;
SELECT * FROM laporan;
SELECT COUNT(*) FROM laporan;
```

**Expected Output:**
- Database: `laporkota`
- Tabel: `laporan` dengan 20 dummy records
- Fields: id, judul, deskripsi, kategori, status, tanggal, created_at, updated_at

---

## 🔧 Konfigurasi Backend

### Langkah 1: Verifikasi File Konfigurasi
File `.env` sudah ada dengan konfigurasi:

```env
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=laporkota
NODE_ENV=development
```

**Pastikan** password kosong jika Anda belum set password MySQL.

### Langkah 2: Verifikasi Model & Controller
- ✅ `models/Laporan.js` - Support filter search, status, kategori
- ✅ `controllers/LaporanController.js` - Handle request dengan filter
- ✅ `routes/laporan.js` - API endpoints

### Langkah 3: Available API Endpoints

#### GET semua laporan dengan filter
```bash
GET http://localhost:5001/api/laporan
Query params:
  - search: string (search di field judul)
  - status: string (Pending, Valid, Invalid)
  - kategori: string (Infrastruktur, Fasilitas Umum, Lingkungan)
  - limit: number (default: 10)
  - offset: number (default: 0)

Contoh:
GET http://localhost:5001/api/laporan?search=jalan&status=Valid&kategori=Infrastruktur
```

#### GET laporan by ID
```bash
GET http://localhost:5001/api/laporan/:id

Contoh:
GET http://localhost:5001/api/laporan/1
```

#### GET status options
```bash
GET http://localhost:5001/api/laporan/options/status
Response: ["Pending", "Valid", "Invalid"]
```

#### GET kategori options
```bash
GET http://localhost:5001/api/laporan/options/kategori
Response: ["Infrastruktur", "Fasilitas Umum", "Lingkungan"]
```

---

## 🎨 Konfigurasi Frontend

### Langkah 1: Halaman Baru Sudah Ditambahkan
- ✅ `client/src/pages/ManajemenLaporan.js` - Halaman filter & tabel
- ✅ `client/src/styles/ManajemenLaporan.css` - Styling modern
- ✅ `client/src/App.js` - Route sudah ditambahkan

### Langkah 2: Update Sidebar (Opsional)
Untuk menambahkan link ke halaman Manajemen Laporan di sidebar, edit file `client/src/components/Sidebar.js`:

```jsx
// Tambahkan di menu items:
<li>
    <Link to="/manajemen-laporan">
        📋 Manajemen Laporan
    </Link>
</li>
```

### Langkah 3: Konfigurasi API URL
Backend API URL sudah di-hardcode di `ManajemenLaporan.js`:
```javascript
const response = await fetch(`http://localhost:5001/api/laporan?${params}`);
```

Jika port berbeda, ubah port 5001 ke port yang sesuai.

---

## 🚀 Menjalankan Aplikasi

### Opsi 1: Run Backend & Frontend Terpisah

**Terminal 1 - Backend:**
```bash
cd C:\Users\Shafa\Downloads\laporkota
npm start
# Server akan jalan di http://localhost:5001
```

**Terminal 2 - Frontend:**
```bash
cd C:\Users\Shafa\Downloads\laporkota\client
npm start
# React akan jalan di http://localhost:3000
```

### Opsi 2: Run Secara Bersamaan (Jika sudah install concurrently)
```bash
cd C:\Users\Shafa\Downloads\laporkota
npm run dev
# Akan start backend dan frontend sekaligus
```

### Opsi 3: Jika Belum Install Dependencies
```bash
# Install backend dependencies
npm install

# Install frontend dependencies
npm install --prefix client

# Jalankan aplikasi
npm run dev
```

---

## ✨ Fitur-Fitur

### 1️⃣ Filter Search
- Cari laporan berdasarkan **judul**
- Real-time search saat mengetik
- Pencarian case-insensitive

### 2️⃣ Filter Status
- Dropdown dengan opsi: Semua Status, Pending, Valid, Invalid
- Dynamic dropdown dari database
- Update otomatis saat filter berubah

### 3️⃣ Filter Kategori
- Dropdown dengan opsi: Semua Kategori, Infrastruktur, Fasilitas Umum, Lingkungan
- Dynamic dropdown dari database
- Kombinable dengan filter lain

### 4️⃣ Tabel Responsive
- Kolom: ID, Judul, Kategori, Status, Tanggal
- Responsive design (mobile-friendly)
- Warna badge berbeda untuk setiap kategori & status
- Format tanggal lokal (Indonesia)

### 5️⃣ Status Tampilan Data
- ⏳ **Loading State** - Saat data sedang dimuat
- ❌ **Error State** - Jika ada error, dengan tombol retry
- 📭 **Empty State** - Jika tidak ada data

### 6️⃣ Styling Modern
- Gradient background
- Smooth animations & transitions
- Shadow & rounded corners
- Dark mode ready (dengan modifikasi CSS)

---

## 🔧 Troubleshooting

### ❌ Error: "Database connection failed"
**Solusi:**
1. Pastikan MySQL XAMPP sudah running
2. Cek konfigurasi `.env`:
   - `DB_HOST`: localhost
   - `DB_USER`: root
   - `DB_PASSWORD`: (kosong jika belum set)
   - `DB_NAME`: laporkota
3. Restart MySQL di XAMPP

### ❌ Error: "Database laporkota not found"
**Solusi:**
1. Import SQL script di phpMyAdmin (lihat Setup Database)
2. Verify di phpMyAdmin bahwa database `laporkota` ada
3. Refresh page setelah import

### ❌ Error: "Cannot GET /api/laporan"
**Solusi:**
1. Pastikan backend server sudah running (`npm start` di root folder)
2. Cek port di `.env` apakah sudah 5001
3. Jika port berbeda, update URL di `ManajemenLaporan.js`

### ❌ Frontend blank / React error
**Solusi:**
1. Pastikan sudah `npm install --prefix client`
2. Jalankan `npm start --prefix client`
3. Cek console browser (F12) untuk error detail
4. Clear browser cache (Ctrl+Shift+Delete)

### ❌ Filter tidak bekerja / data tidak berubah
**Solusi:**
1. Buka DevTools (F12) → Network tab
2. Cek request ke `/api/laporan?...` apakah OK
3. Cek response apakah data ada
4. Jika error 500, cek console backend untuk error message

### ❌ Dropdown status/kategori kosong
**Solusi:**
1. Ensure database sudah ada data
2. Check query di backend: `SELECT DISTINCT status FROM laporan`
3. Restart backend server
4. Clear browser cache

---

## 📝 Struktur Database

### Tabel: laporan
| Field | Type | Keterangan |
|-------|------|-----------|
| id | INT (PK, AI) | Primary Key |
| judul | VARCHAR(255) | Judul laporan |
| deskripsi | LONGTEXT | Deskripsi detail |
| kategori | VARCHAR(100) | Kategori laporan |
| status | ENUM | Pending, Valid, Invalid |
| tanggal | DATETIME | Waktu laporan dibuat |
| created_at | TIMESTAMP | Auto-generated |
| updated_at | TIMESTAMP | Auto-updated |

### Kategori Tersedia
- Infrastruktur
- Fasilitas Umum
- Lingkungan

### Status Tersedia
- Pending (⚠️ Warning)
- Valid (✅ Success)
- Invalid (❌ Danger)

---

## 📖 Contoh Penggunaan API

### cURL Request
```bash
# Get semua laporan
curl "http://localhost:5001/api/laporan"

# Search laporan
curl "http://localhost:5001/api/laporan?search=jalan"

# Filter by status
curl "http://localhost:5001/api/laporan?status=Valid"

# Filter by kategori
curl "http://localhost:5001/api/laporan?kategori=Infrastruktur"

# Kombinasi filter
curl "http://localhost:5001/api/laporan?search=jalan&status=Valid&kategori=Infrastruktur"
```

### Response Format
```json
{
    "success": true,
    "message": "Data laporan berhasil diambil",
    "data": [
        {
            "id": 1,
            "judul": "Jalan Berlubang di Jalan Merdeka",
            "deskripsi": "Terdapat lubang besar di tengah jalan",
            "kategori": "Infrastruktur",
            "status": "Valid",
            "tanggal": "2026-01-05T00:00:00.000Z"
        }
    ],
    "pagination": {
        "total": 20,
        "limit": 10,
        "offset": 0,
        "page": 1
    }
}
```

---

## 🎓 Tips untuk Pengembangan Lebih Lanjut

1. **Tambah Fitur Edit/Delete:**
   - Buat endpoint PATCH & DELETE di backend
   - Tambah button di tabel untuk edit/delete

2. **Export Data:**
   - Export ke Excel/PDF menggunakan library `exceljs` atau `pdfkit`

3. **Pagination UI:**
   - Tambah pagination buttons di bawah tabel

4. **Real-time Updates:**
   - Gunakan WebSocket (Socket.io sudah ada) untuk real-time updates

5. **Authentication:**
   - Tambah login/logout
   - Protect routes dengan JWT tokens

6. **Advanced Filters:**
   - Date range filter
   - Multi-select untuk kategori
   - Advanced search

---

## 📞 Support
Jika ada error atau pertanyaan, cek:
1. Console browser (F12)
2. Backend console output
3. Database di phpMyAdmin

**Selamat menggunakan Sistem Pelaporan Kota!** 🎉
