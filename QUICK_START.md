# ⚡ Quick Start - Dashboard Admin Filter (5 Menit Setup)

## 🚀 Langsung ke Aksi!

### Step 1: Import Database (2 min)
```bash
1. Buka phpMyAdmin: http://localhost/phpmyadmin
2. Click "Import" tab
3. Upload: database/setup.sql
4. Click "Go"
5. Database laporkota + tabel + data siap! ✅
```

### Step 2: Start Backend (1 min)
```bash
# Terminal 1
cd C:\Users\Shafa\Downloads\laporkota
npm start

# Harusnya: 🚀 Server berjalan di http://localhost:5001
```

### Step 3: Start Frontend (1 min)
```bash
# Terminal 2
cd C:\Users\Shafa\Downloads\laporkota\client
npm start

# Harusnya: Compiled successfully!
# Browser otomatis buka: http://localhost:3000
```

### Step 4: Akses Dashboard (1 min)
```
Buka browser:
http://localhost:3000/manajemen-laporan
```

**BOOM! Dashboard sudah jalan!** 🎉

---

## 📋 File-File Penting

| File | Fungsi | Status |
|------|--------|--------|
| `database/setup.sql` | SQL script database | 🆕 BARU |
| `models/Laporan.js` | Database queries | ✨ UPDATE |
| `controllers/LaporanController.js` | API logic | ✨ UPDATE |
| `routes/laporan.js` | API routes | ✨ UPDATE |
| `client/src/pages/ManajemenLaporan.js` | React component | 🆕 BARU |
| `client/src/styles/ManajemenLaporan.css` | Styling | 🆕 BARU |
| `client/src/App.js` | Router | ✨ UPDATE |

---

## 🔗 API Endpoints

| Method | Endpoint | Fungsi |
|--------|----------|--------|
| GET | `/api/laporan` | Semua laporan + filter |
| GET | `/api/laporan/:id` | Detail laporan |
| GET | `/api/laporan/options/status` | Dropdown status |
| GET | `/api/laporan/options/kategori` | Dropdown kategori |

### Contoh Query:
```bash
# Semua
GET http://localhost:5001/api/laporan

# Search
GET http://localhost:5001/api/laporan?search=jalan

# Status
GET http://localhost:5001/api/laporan?status=Valid

# Kategori
GET http://localhost:5001/api/laporan?kategori=Infrastruktur

# Kombinasi
GET http://localhost:5001/api/laporan?search=jalan&status=Valid&kategori=Infrastruktur
```

---

## 🎯 Fitur-Fitur Utama

✅ **Search** - Cari judul laporan  
✅ **Status Filter** - Dropdown dinamis (Pending, Valid, Invalid)  
✅ **Kategori Filter** - Dropdown dinamis (Infrastruktur, Fasilitas Umum, Lingkungan)  
✅ **Kombinasi Filter** - Bisa pakai semuanya sekaligus  
✅ **Responsive Design** - Mobile-friendly  
✅ **Modern UI** - Gradient, smooth animations  
✅ **Error Handling** - Loading, error, empty states  
✅ **Real-time** - Auto-fetch saat filter berubah  

---

## 🆘 Troubleshooting Cepat

### Backend Error: Database connection failed
```bash
✓ Pastikan MySQL XAMPP running
✓ Cek .env: DB_HOST=localhost, DB_USER=root, DB_PASSWORD=(kosong)
✓ Restart MySQL di XAMPP
```

### Frontend Blank / React Error
```bash
✓ npm install --prefix client
✓ npm start --prefix client
✓ Clear cache: Ctrl+Shift+Delete
✓ Cek console: F12 → Console tab
```

### Dropdown Status/Kategori Kosong
```bash
✓ Database sudah punya data?
  Query: SELECT DISTINCT status FROM laporkota.laporan;
✓ Restart backend
✓ Hard refresh: Ctrl+F5
```

### Filter Tidak Bekerja
```bash
✓ Buka DevTools: F12 → Network tab
✓ Cek request ke /api/laporan?... (status 200?)
✓ Cek response ada data?
✓ Jika error 500, lihat backend console
```

---

## 📊 Database Info

```sql
Database: laporkota
Table: laporan (20 dummy records)

Fields:
- id (INT, PRIMARY KEY)
- judul (VARCHAR 255)
- kategori (Infrastruktur, Fasilitas Umum, Lingkungan)
- status (Pending, Valid, Invalid)
- tanggal (DATETIME)
- created_at, updated_at (TIMESTAMP)
```

---

## 🔐 Configuration

### `.env` (Backend)
```env
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=laporkota
NODE_ENV=development
```

### API URL (Frontend)
**File:** `client/src/pages/ManajemenLaporan.js` (baris ~23)
```javascript
const response = await fetch(`http://localhost:5001/api/laporan?${params}`);
```
*Ubah port jika berbeda*

---

## 📱 URL Navigasi

| Halaman | URL |
|---------|-----|
| Dashboard | http://localhost:3000/ |
| Manajemen Laporan | http://localhost:3000/manajemen-laporan |
| Admin Dashboard | http://localhost:3000/admin-dashboard |
| Form Laporan | http://localhost:3000/laporan/buat |
| Kategori | http://localhost:3000/kategori |
| phpMyAdmin | http://localhost/phpmyadmin |

---

## 🎨 UI Breakdown

```
┌─────────────────────────────────────────────────┐
│ HEADER: "Manajemen Laporan"                     │
├─────────────────────────────────────────────────┤
│ FILTER SECTION                                  │
│ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐│
│ │   Search    │ │   Status    │ │  Kategori   ││
│ └─────────────┘ └─────────────┘ └─────────────┘│
│ ┌──────────────┐                                │
│ │ Reset Filter │                                │
│ └──────────────┘                                │
├─────────────────────────────────────────────────┤
│ TABLE: ID | Judul | Kategori | Status | Tanggal│
│ ┌─────────────────────────────────────────────┐ │
│ │ #1  │ Jalan Rusak... │ Infrastr│ Valid │... │ │
│ │ #2  │ Lampu Mati...  │ Fasilit│ Valid │... │ │
│ │ #3  │ Sampah...      │ Lingk. │Pending│... │ │
│ └─────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────┘
```

---

## 💻 Code Snippets Reference

### Fetch dari Frontend
```javascript
const response = await fetch(`http://localhost:5001/api/laporan?search=${search}&status=${status}&kategori=${kategori}`);
const data = await response.json();
console.log(data.data); // Array of laporan
```

### Query di Backend
```javascript
"SELECT * FROM laporan WHERE judul LIKE ? AND status = ? AND kategori = ? ORDER BY tanggal DESC"
// params: ["%search%", "Valid", "Infrastruktur"]
```

### Render di React
```javascript
{laporan.map(lap => (
    <tr key={lap.id}>
        <td>#{lap.id}</td>
        <td>{lap.judul}</td>
        <td><span className={`badge badge-${lap.kategori}`}>{lap.kategori}</span></td>
        <td><span className={`badge badge-${lap.status}`}>{lap.status}</span></td>
        <td>{formatDate(lap.tanggal)}</td>
    </tr>
))}
```

---

## 🧪 Quick Test cURL

```bash
# Test 1: Semua laporan
curl http://localhost:5001/api/laporan | jq

# Test 2: Search "jalan"
curl "http://localhost:5001/api/laporan?search=jalan" | jq

# Test 3: Status Valid
curl "http://localhost:5001/api/laporan?status=Valid" | jq

# Test 4: Kategori Infrastruktur
curl "http://localhost:5001/api/laporan?kategori=Infrastruktur" | jq

# Test 5: Dropdown options
curl http://localhost:5001/api/laporan/options/status | jq
curl http://localhost:5001/api/laporan/options/kategori | jq
```

---

## 📚 Documentation Files

- `SETUP_MANAJEMEN_LAPORAN.md` - Setup guide lengkap
- `IMPLEMENTASI_RINGKASAN.md` - Struktur & checklist
- `PENJELASAN_CODE_DETAIL.md` - Code explanation
- `database/setup.sql` - SQL script
- `QUICK_START.md` - File ini

---

## ✨ Next Steps (Optional)

1. **Edit/Delete Laporan** - Tambah PATCH & DELETE endpoint
2. **Export Data** - Excel/PDF export
3. **Pagination UI** - Previous/Next buttons
4. **Real-time Updates** - WebSocket integration
5. **Authentication** - Login system
6. **Advanced Filters** - Date range, multi-select
7. **Dashboard Widgets** - Charts, statistics
8. **Mobile App** - React Native version

---

## 🎓 Learning Resources

- React Hooks: https://react.dev/reference/react
- Express.js: https://expressjs.com
- MySQL: https://www.mysql.com/
- REST API Design: https://restfulapi.net
- CSS Grid: https://css-tricks.com/snippets/css/complete-guide-grid/

---

## 📞 Common Issues & Solutions

| Issue | Solution |
|-------|----------|
| Port already in use | Ubah PORT di `.env` atau kill process di port 5001 |
| CORS error | Pastikan CORS enabled di server.js |
| Data tidak muncul | Check MySQL, database `laporkota` ada? |
| Dropdown kosong | Database kosong? Insert dummy data di phpMyAdmin |
| Filter slow | Add index di database untuk WHERE columns |
| UI broken | Clear browser cache (Ctrl+Shift+Delete) |
| Old data shown | Hard refresh (Ctrl+F5) |

---

**Selamat! Anda sudah punya dashboard admin yang fully functional!** 🎉

**Tips:** Jika ada bug, cek:
1. Backend console (terminal 1)
2. Frontend console (F12 di browser)
3. Network tab di DevTools
4. Database di phpMyAdmin

**Happy coding!** 💻
