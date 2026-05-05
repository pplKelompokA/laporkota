# ✅ Verification & Testing Checklist

Panduan lengkap untuk memverifikasi bahwa semua sudah working dengan baik.

---

## 🔍 Pre-Setup Checklist

Sebelum mulai, pastikan:
- [ ] XAMPP installed dan MySQL sudah running
- [ ] Port 3000 (React) kosong
- [ ] Port 5001 (Node) kosong
- [ ] Node.js & npm sudah installed
- [ ] dependencies sudah di-install (`npm install`)

---

## 📊 Database Verification

### ✓ Step 1: Cek Database Exist
```bash
# Buka MySQL CLI
mysql -u root -p

# (password: Enter/kosong)

# Query:
SHOW DATABASES;
```

**Expected:** Harus ada `laporkota` dalam list

### ✓ Step 2: Cek Tabel Exist
```sql
USE laporkota;
SHOW TABLES;
```

**Expected:** Ada tabel `laporan`

### ✓ Step 3: Cek Struktur Tabel
```sql
DESCRIBE laporan;
```

**Expected Output:**
```
| Field | Type | Null | Key | Default | Extra |
|-------|------|------|-----|---------|-------|
| id | int | NO | PRI | NULL | auto_increment |
| judul | varchar(255) | NO | | NULL | |
| deskripsi | longtext | YES | | NULL | |
| kategori | varchar(100) | NO | | NULL | |
| status | enum | YES | | Pending | |
| tanggal | datetime | YES | | NULL | |
| created_at | timestamp | NO | | CURRENT_TIMESTAMP | |
| updated_at | timestamp | NO | | CURRENT_TIMESTAMP | on update CURRENT_TIMESTAMP |
```

### ✓ Step 4: Cek Data Ada
```sql
SELECT COUNT(*) FROM laporan;
SELECT * FROM laporan LIMIT 5;
```

**Expected:**
- COUNT harus ≥ 20 (dummy data)
- Kolom: id, judul, deskripsi, kategori, status, tanggal

### ✓ Step 5: Cek Distinct Values
```sql
SELECT DISTINCT status FROM laporan;
SELECT DISTINCT kategori FROM laporan;
```

**Expected Status:** Pending, Valid, Invalid
**Expected Kategori:** Infrastruktur, Fasilitas Umum, Lingkungan

---

## 🔧 Backend Verification

### ✓ Step 1: Check .env File
**File:** `.env`
```env
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=laporkota
NODE_ENV=development
```

**Pastikan:** Semua value correct, terutama DB_PASSWORD kosong

### ✓ Step 2: Start Backend
```bash
cd C:\Users\Shafa\Downloads\laporkota
npm start
```

**Expected Output:**
```
🚀 Server berjalan di http://localhost:5001
🔌 WebSocket ready
Environment: development
MySQL Connected ✅
```

**Jika error, cek:**
- MySQL running?
- Konfigurasi .env correct?
- Port 5001 sudah dipakai?

### ✓ Step 3: Test API Endpoint - Get All
**URL:** `http://localhost:5001/api/laporan`

**Gunakan:** Browser atau Postman atau curl

```bash
curl http://localhost:5001/api/laporan
```

**Expected Response:**
```json
{
    "success": true,
    "message": "Data laporan berhasil diambil",
    "data": [
        {
            "id": 1,
            "judul": "Jalan Berlubang...",
            "deskripsi": "...",
            "kategori": "Infrastruktur",
            "status": "Valid",
            "tanggal": "2026-01-05T00:00:00.000Z",
            "created_at": "...",
            "updated_at": "..."
        }
        // ... lebih banyak
    ],
    "pagination": {
        "total": 20,
        "limit": 10,
        "offset": 0,
        "page": 1
    }
}
```

✅ **Jika berhasil:** Status 200, data array ada

### ✓ Step 4: Test Filter - Search
**URL:** `http://localhost:5001/api/laporan?search=jalan`

```bash
curl "http://localhost:5001/api/laporan?search=jalan"
```

**Expected:** Data yang hasilnya mengandung "jalan" di field judul

### ✓ Step 5: Test Filter - Status
**URL:** `http://localhost:5001/api/laporan?status=Valid`

```bash
curl "http://localhost:5001/api/laporan?status=Valid"
```

**Expected:** Hanya data dengan status "Valid"

### ✓ Step 6: Test Filter - Kategori
**URL:** `http://localhost:5001/api/laporan?kategori=Infrastruktur`

```bash
curl "http://localhost:5001/api/laporan?kategori=Infrastruktur"
```

**Expected:** Hanya data dengan kategori "Infrastruktur"

### ✓ Step 7: Test Combined Filter
**URL:** `http://localhost:5001/api/laporan?search=jalan&status=Valid&kategori=Infrastruktur`

```bash
curl "http://localhost:5001/api/laporan?search=jalan&status=Valid&kategori=Infrastruktur"
```

**Expected:** Data yang match semua 3 filter

### ✓ Step 8: Test Dropdown - Status Options
**URL:** `http://localhost:5001/api/laporan/options/status`

```bash
curl http://localhost:5001/api/laporan/options/status
```

**Expected Response:**
```json
{
    "success": true,
    "data": ["Pending", "Valid", "Invalid"]
}
```

### ✓ Step 9: Test Dropdown - Kategori Options
**URL:** `http://localhost:5001/api/laporan/options/kategori`

```bash
curl http://localhost:5001/api/laporan/options/kategori
```

**Expected Response:**
```json
{
    "success": true,
    "data": ["Infrastruktur", "Fasilitas Umum", "Lingkungan"]
}
```

### ✓ Step 10: Test Get By ID
**URL:** `http://localhost:5001/api/laporan/1`

```bash
curl http://localhost:5001/api/laporan/1
```

**Expected:** Detail laporan dengan id=1

---

## ⚛️ Frontend Verification

### ✓ Step 1: Start React
```bash
cd C:\Users\Shafa\Downloads\laporkota\client
npm start
```

**Expected Output:**
```
Compiled successfully!
You can now view laporkota in the browser.
Local: http://localhost:3000
```

Browser otomatis buka localhost:3000

### ✓ Step 2: Navigate to Manajemen Laporan
**URL:** `http://localhost:3000/manajemen-laporan`

**Expected:** Halaman loading sebentar, lalu tampil:
- Header "Manajemen Laporan"
- Filter section (search input, 2 dropdowns, reset button)
- Tabel dengan data

### ✓ Step 3: Test Search Filter
1. Di input "🔍 Cari Judul", ketik: `jalan`
2. Tekan Enter atau tunggu
3. Tabel update showing only "jalan" related records

**Expected:** Hanya records yang judul-nya mengandung "jalan"

### ✓ Step 4: Test Status Filter
1. Buka dropdown "📊 Status"
2. Pilih: `Valid`
3. Tabel auto-update

**Expected:** Hanya records dengan status "Valid"

### ✓ Step 5: Test Kategori Filter
1. Buka dropdown "📁 Kategori"
2. Pilih: `Infrastruktur`
3. Tabel auto-update

**Expected:** Hanya records dengan kategori "Infrastruktur"

### ✓ Step 6: Test Combined Filter
1. Search: `jalan`
2. Status: `Valid`
3. Kategori: `Infrastruktur`
4. Lihat tabel

**Expected:** Records yang match SEMUA 3 kriteria

### ✓ Step 7: Test Reset Filter
1. Klik tombol "🔄 Reset Filter"
2. Lihat tabel

**Expected:** Kembali menampilkan semua records

### ✓ Step 8: Test UI Elements
Pastikan ada:
- [ ] Header dengan gradient purple
- [ ] Filter section dengan white background
- [ ] Input search dengan placeholder
- [ ] 2 dropdown (status, kategori)
- [ ] Tombol Reset Filter
- [ ] Tabel dengan 5 kolom
- [ ] Badge untuk kategori (warna berbeda)
- [ ] Badge untuk status (warna berbeda)

### ✓ Step 9: Test Responsive Design
Buka DevTools (F12) → Toggle device toolbar

Test di berbagai ukuran:
- [ ] Desktop (1920x1080) - 3 input dalam 1 baris
- [ ] Tablet (768x1024) - 2 input per baris
- [ ] Mobile (375x667) - 1 input per baris, scrollable table

### ✓ Step 10: Test Error States
**Simulasi error:**
1. Stop backend server
2. Refresh frontend
3. Seharusnya muncul error message
4. Tombol "Coba Lagi" berfungsi

**Expected:** Error state muncul dengan pesan yang jelas

---

## 🧪 Advanced Testing

### Test 1: Performance
1. Buka DevTools → Network tab
2. Reload page
3. Lihat waktu load setiap request

**Expected:**
- `/api/laporan` < 200ms
- Initial page load < 2 seconds
- No failed requests (200 status)

### Test 2: Data Consistency
1. Query database directly di phpMyAdmin
2. Compare dengan data di UI

**Expected:** Data sama persis

### Test 3: Filter Combinations
Try berbagai kombinasi:
- [ ] Search only
- [ ] Status only
- [ ] Kategori only
- [ ] Search + Status
- [ ] Search + Kategori
- [ ] Status + Kategori
- [ ] Search + Status + Kategori
- [ ] Empty search (semua)
- [ ] Non-existent search (empty result)

### Test 4: Edge Cases
- [ ] Search dengan spasi: " "
- [ ] Search dengan special chars: "@#$"
- [ ] Search case sensitivity: "JALAN" vs "jalan"
- [ ] Very long search string
- [ ] SQL injection attempt: "' OR '1'='1"

**Expected:** Semua harus safe & working

### Test 5: Browser Compatibility
Test di:
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge
- [ ] Mobile browsers (Chrome Mobile, Safari iOS)

---

## 🐛 Debugging Tips

### Jika Data Tidak Muncul di Tabel

**Step 1: Check Backend**
```bash
# Terminal backend
npm start

# Lihat output
MySQL Connected ✅
```

**Step 2: Check API Response**
```bash
# Terminal baru
curl http://localhost:5001/api/laporan

# Pastikan response OK (bukan error)
```

**Step 3: Check Frontend Console**
```
Browser → F12 → Console
Cari error message
```

**Step 4: Check Network Tab**
```
Browser → F12 → Network
Click ke /api/laporan request
Lihat Response
```

### Jika Dropdown Kosong

**Step 1: Check Database**
```sql
SELECT DISTINCT status FROM laporkota.laporan;
SELECT DISTINCT kategori FROM laporkota.laporan;
```

**Step 2: Test API Options**
```bash
curl http://localhost:5001/api/laporan/options/status
curl http://localhost:5001/api/laporan/options/kategori
```

**Step 3: Hard Refresh Browser**
```
Ctrl+F5 (clear cache)
```

### Jika Filter Tidak Bekerja

**Step 1: Open DevTools Network Tab**
```
F12 → Network tab
Change filter
Check request URL
```

**Example:** Should see:
```
/api/laporan?search=jalan&status=Valid
```

**Step 2: Check Response**
```
Klik request → Response tab
Pastikan data yang return sesuai filter
```

**Step 3: Check Console for Errors**
```
F12 → Console tab
Cari error messages
```

---

## ✅ Final Checklist

Pastikan semua ✓:

- [ ] Database `laporkota` ada
- [ ] Tabel `laporan` ada dengan struktur correct
- [ ] 20 dummy data sudah ter-insert
- [ ] Backend running di port 5001
- [ ] Frontend running di port 3000
- [ ] API `/api/laporan` return data (status 200)
- [ ] Dropdown status ada options
- [ ] Dropdown kategori ada options
- [ ] Search filter bekerja
- [ ] Status filter bekerja
- [ ] Kategori filter bekerja
- [ ] Reset filter bekerja
- [ ] Tabel display dengan correct format
- [ ] Badge warna sesuai status/kategori
- [ ] Loading state muncul
- [ ] Error state muncul (saat backend stop)
- [ ] Empty state muncul (search no result)
- [ ] Responsive di mobile
- [ ] No console errors
- [ ] No network errors (404, 500)

**Jika semua ✓ = SEMUANYA WORKING!** 🎉

---

## 📞 Still Having Issues?

### For Help, Check:

1. **Backend Console** (Terminal window)
   - MySQL Connected ✅ ?
   - Server running di 5001?
   - Any error messages?

2. **Frontend Console** (F12 in Browser)
   - Any JS errors?
   - Any fetch errors?

3. **Network Tab** (F12 → Network)
   - API request successful (200)?
   - Response has correct data?

4. **Database** (phpMyAdmin)
   - Database exist?
   - Table exist?
   - Data there?

5. **Ports**
   - 3000 available?
   - 5001 available?
   - 3306 (MySQL) available?

### Common Solutions:

| Problem | Solution |
|---------|----------|
| `Cannot GET /api/laporan` | Backend not running, restart: `npm start` |
| `Database connection failed` | Check MySQL, check .env credentials |
| `CORS error` | Backend CORS configured? Check server.js |
| `Dropdown empty` | Import SQL, check database has data |
| `UI not loading` | Check frontend console (F12) for errors |
| `Old data shown` | Hard refresh: Ctrl+F5 |
| `Port already in use` | Kill process or change PORT in .env |
| `npm install error` | Delete node_modules, npm cache clean, npm install |

---

## 🎓 Learning Validation

Pastikan anda mengerti:

- [ ] Bagaimana database query dengan filter bekerja
- [ ] Bagaimana React state management bekerja
- [ ] Bagaimana fetch API call dari React ke backend
- [ ] Bagaimana REST API endpoint design
- [ ] Bagaimana CSS responsive grid bekerja
- [ ] Bagaimana component lifecycle dengan useEffect
- [ ] Bagaimana parameterized query prevent SQL injection
- [ ] Bagaimana error handling di backend & frontend

**Jika paham semua = siap untuk production!** 💪

---

**Happy testing & debugging!** 🧪
