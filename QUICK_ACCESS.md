# 🎯 QUICK ACCESS GUIDE - Admin Dashboard

## ✅ Servers Sudah Berjalan!

### 🖥️ Backend Server
- **URL**: http://localhost:5000
- **Status**: ✅ Running
- **Health Check**: http://localhost:5000/api/health

### 🌐 Frontend Server  
- **URL**: http://localhost:3000
- **Status**: ✅ Running

---

## 📊 Akses Admin Dashboard

### Cara 1: Via Sidebar Menu
1. Buka browser ke: **http://localhost:3000**
2. Lihat sidebar di sebelah kiri
3. Klik menu **📈 Dashboard Admin**
4. Dashboard akan loading otomatis ✨

### Cara 2: Direct URL
Akses langsung ke:
```
http://localhost:3000/admin-dashboard
```

---

## 🎨 Apa yang Akan Anda Lihat

### 1. **Summary Cards** (6 Kartu)
```
📊 Total Laporan      | ⏳ Menunggu Verifikasi
✅ Terverifikasi      | ⚙️ Sedang Diproses
🎉 Selesai            | ❌ Ditolak
```

### 2. **Grafik Visualisasi**
- Pie Chart: Status distribution
- Bar Chart: Kategori comparison  
- Line Chart: Time-based trends

### 3. **Laporan Prioritas**
Daftar laporan dengan vote tertinggi, diurutkan otomatis

### 4. **Aktivitas Terbaru**
Real-time stream aktivitas: laporan baru, status change, komentar

### 5. **Alert & Notifikasi**
🚨 Overdue (> 7 hari)
⚠️ High Priority (vote > 10)
⏳ Pending verification

### 6. **Filter & Export**
- Filter by status, kategori, tanggal
- Export ke Excel atau PDF
- Reset filter

---

## 🔄 Real-Time Features

Dashboard terhubung ke server via **WebSocket (Socket.io)**:

✅ Auto-update tanpa refresh
✅ Live activity stream
✅ Real-time statistics
✅ Automatic reconnection

---

## 📱 Responsive Design

Akses dari:
- 🖥️ **Desktop** (full features)
- 📱 **Tablet** (optimized layout)
- 📲 **Mobile** (touch-friendly)

---

## 🔧 Troubleshooting

### Dashboard tidak load?
1. Refresh halaman (Ctrl+F5)
2. Check browser console (F12)
3. Verify backend: http://localhost:5000/api/health

### Grafik tidak muncul?
1. Pastikan Chart.js terinstall: `npm install chart.js react-chartjs-2 --prefix client`
2. Refresh page

### Export tidak bisa?
1. Check backend server running
2. Verify ExcelJS installed: `npm install exceljs pdfkit`

### WebSocket connection failed?
1. Backend harus running di port 5000
2. Check firewall settings
3. Open browser DevTools (F12) → Network → WS

---

## 📋 API Endpoints

Backend sudah support endpoints berikut:

```
GET /api/dashboard/statistics         ✅
GET /api/dashboard/priority-reports   ✅  
GET /api/dashboard/activities         ✅
GET /api/dashboard/trends             ✅
GET /api/dashboard/alerts             ✅
GET /api/dashboard/chart-data         ✅
GET /api/dashboard/filtered-reports   ✅
GET /api/dashboard/export             ✅
```

Test dengan curl:
```bash
curl http://localhost:5000/api/dashboard/statistics
```

---

## 🚀 Development Mode Commands

### Jalankan kedua server:
```bash
npm run dev
```

### Atau jalankan terpisah:
```bash
# Terminal 1 - Backend
npm start

# Terminal 2 - Frontend (di /client)
npm start
```

---

## 📚 Documentation Files

Untuk informasi lebih detail, baca:

1. **ADMIN_DASHBOARD_DOCS.md**
   - Fitur lengkap & API reference
   - Troubleshooting guide

2. **ADMIN_DASHBOARD_SETUP.md**
   - Setup instructions
   - Performance tips

3. **IMPLEMENTATION_SUMMARY.md**
   - Overview perubahan
   - File structure

---

## 🎉 Selesai!

Dashboard Admin Statistik siap digunakan! 🚀

**Next Step**: 
👉 Buka http://localhost:3000/admin-dashboard di browser Anda

---

**Last Updated**: 2026-04-23  
**Status**: ✅ Production Ready
