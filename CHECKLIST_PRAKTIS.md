# 📋 CHECKLIST PRAKTIS - Dashboard Admin Filter

## 🚀 Sebelum Mulai

- [ ] XAMPP running (Apache & MySQL)
- [ ] Port 3000, 5001, 3306 kosong
- [ ] Node.js & npm installed
- [ ] Dependencies sudah di-install

---

## 📊 Setup Database (5 min)

```
☐ Buka: http://localhost/phpmyadmin
☐ Tab: Import
☐ Upload: database/setup.sql
☐ Click: Go
☐ Verify: SELECT COUNT(*) FROM laporkota.laporan; (should be 20)
```

---

## 🔧 Start Backend (1 min)

```bash
cd C:\Users\Shafa\Downloads\laporkota
npm start
```

✅ Expected: `🚀 Server berjalan di http://localhost:5001`

- [ ] Backend running
- [ ] MySQL Connected ✅
- [ ] Listen port 5001

---

## ⚛️ Start Frontend (1 min)

```bash
cd C:\Users\Shafa\Downloads\laporkota\client
npm start
```

✅ Expected: `Compiled successfully!`

- [ ] Frontend running
- [ ] Browser buka localhost:3000
- [ ] Walang errors

---

## 🌐 Access Dashboard

```
URL: http://localhost:3000/manajemen-laporan
```

- [ ] Halaman loading
- [ ] Header "Manajemen Laporan" muncul
- [ ] Filter section visible
- [ ] Tabel visible dengan data
- [ ] No console errors

---

## 🧪 Quick Tests

### Test 1: Load Data
```
☐ Halaman load (tidak blank)
☐ Tabel punya data
☐ Count > 0
```

### Test 2: Search Filter
```
☐ Type "jalan" di search
☐ Tabel update
☐ Hanya records dengan "jalan" muncul
```

### Test 3: Status Filter
```
☐ Select "Valid" di dropdown status
☐ Tabel update
☐ Hanya Valid records muncul
```

### Test 4: Kategori Filter
```
☐ Select "Infrastruktur" di dropdown kategori
☐ Tabel update
☐ Hanya Infrastruktur records muncul
```

### Test 5: Reset Filter
```
☐ Click "Reset Filter"
☐ Search cleared
☐ Status = "Semua Status"
☐ Kategori = "Semua Kategori"
☐ Tabel kembali ke semua data
```

### Test 6: Responsive
```
☐ Open DevTools: F12
☐ Toggle device toolbar
☐ Test mobile view (375px)
☐ UI responsive & readable
☐ Tabel scrollable
```

### Test 7: API Direct Test
```bash
☐ curl http://localhost:5001/api/laporan | jq
☐ curl "http://localhost:5001/api/laporan?search=jalan" | jq
☐ curl "http://localhost:5001/api/laporan?status=Valid" | jq
☐ curl http://localhost:5001/api/laporan/options/status | jq
```

---

## ✅ Success Indicators

Jika semuanya ✓, Anda berhasil!

```
✅ Backend running port 5001
✅ Frontend running port 3000
✅ Database laporkota exist
✅ Tabel laporan ada 20 records
✅ API /api/laporan return data
✅ Dropdown punya options
✅ Filter bekerja (search, status, kategori)
✅ Reset filter works
✅ Tabel display correct
✅ No errors di console
✅ Responsive di mobile
✅ No network errors (200 OK)
```

**SELAMAT! 🎉 Sistem ready!**

---

## 🐛 Jika Ada Problem

### Problem: Backend tidak start
```
✓ MySQL running? (XAMPP Control Panel)
✓ Port 5001 kosong?
✓ npm install done?
✓ .env file ada?
```

### Problem: Tabel blank
```
✓ Database ada? (phpmyadmin)
✓ Data ada? (SELECT COUNT(*)...)
✓ API return data? (curl /api/laporan)
✓ Console errors? (F12)
```

### Problem: Filter tidak bekerja
```
✓ Backend running?
✓ Network tab show 200?
✓ Response punya data?
✓ Console errors?
```

### Problem: Dropdown kosong
```
✓ Database ada dummy data?
✓ Restart backend
✓ Hard refresh: Ctrl+F5
✓ Check console
```

---

## 📁 File Structure

```
laporkota/
├── database/
│   └── setup.sql ................. 🆕 SQL script
├── models/
│   └── Laporan.js ................ ✨ Updated (filter)
├── controllers/
│   └── LaporanController.js ....... ✨ Updated (getAll, options)
├── routes/
│   └── laporan.js ................ ✨ Updated (endpoints)
├── client/src/
│   ├── pages/
│   │   └── ManajemenLaporan.js .... 🆕 React component
│   ├── styles/
│   │   └── ManajemenLaporan.css ... 🆕 Styling
│   └── App.js .................... ✨ Updated (route)
├── .env .......................... Configuration
├── server.js ..................... Backend entry
├── README_IMPLEMENTASI.md ........ 🆕 Summary
├── QUICK_START.md ................ 🆕 Quick ref
├── SETUP_MANAJEMEN_LAPORAN.md .... 🆕 Setup guide
├── VERIFICATION_TESTING.md ....... 🆕 Testing guide
└── PENJELASAN_CODE_DETAIL.md ..... 🆕 Learning
```

---

## 🎯 URLs Reference

| Halaman | URL |
|---------|-----|
| Dashboard | http://localhost:3000 |
| Manajemen Laporan | http://localhost:3000/manajemen-laporan |
| phpMyAdmin | http://localhost/phpmyadmin |
| Backend Health | http://localhost:5001/api/health |

---

## 💾 Commands Reference

```bash
# Backend
npm start                    # Start backend
npm install                  # Install dependencies

# Frontend
npm start --prefix client    # Start frontend
npm install --prefix client  # Install frontend deps

# Database
mysql -u root -p            # Connect MySQL

# Both (if installed)
npm run dev                  # Start both
```

---

## 📊 API Quick Reference

```bash
# Get All
GET http://localhost:5001/api/laporan

# Search
GET http://localhost:5001/api/laporan?search=jalan

# Status Filter
GET http://localhost:5001/api/laporan?status=Valid

# Kategori Filter
GET http://localhost:5001/api/laporan?kategori=Infrastruktur

# Combined
GET http://localhost:5001/api/laporan?search=jalan&status=Valid&kategori=Infrastruktur

# Options
GET http://localhost:5001/api/laporan/options/status
GET http://localhost:5001/api/laporan/options/kategori

# By ID
GET http://localhost:5001/api/laporan/1
```

---

## 🎨 UI Components

```
┌─────────────────────────────────────┐
│  HEADER: Manajemen Laporan          │
├─────────────────────────────────────┤
│ FILTER SECTION:                     │
│ [Search Input] [Status ▼] [Kat ▼]   │
│ [Reset Button]                      │
├─────────────────────────────────────┤
│ TABLE:                              │
│ ID | Judul | Kategori | Status | TGL│
│ #1 | ...   | [Badge] | [Badge] | ...│
│ #2 | ...   | [Badge] | [Badge] | ...│
│ ... (scrollable)                    │
└─────────────────────────────────────┘
```

---

## 🔐 Configuration

### .env
```env
PORT=5001
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=laporkota
```

### API URL (Frontend)
```javascript
// File: client/src/pages/ManajemenLaporan.js
fetch(`http://localhost:5001/api/laporan?${params}`)
```

---

## 📞 Quick Debugging

### F12 Console Errors
```
Buka: F12 → Console
Cari: Error messages
Fix: Cek error, restart backend/frontend
```

### Network Errors
```
Buka: F12 → Network
Cari: /api/laporan request
Cek: Status 200? Response ada?
```

### MySQL Issues
```
Check: phpmyadmin → laporkota database
Verify: laporan table ada
Count: SELECT COUNT(*) → should ≥ 20
```

---

## ✨ Success!

Jika sudah sampai sini dan semua working:

```
✅ Dashboard running
✅ Filter working
✅ Data displaying
✅ No errors
✅ Responsive design
✅ Production ready
```

**Congratulations! 🎉**

---

## 📚 Need More Help?

- `QUICK_START.md` - 5 minute setup
- `SETUP_MANAJEMEN_LAPORAN.md` - Detailed setup
- `PENJELASAN_CODE_DETAIL.md` - Code explanation
- `VERIFICATION_TESTING.md` - Step-by-step testing

---

**Happy coding!** 💻✨
