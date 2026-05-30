# 📊 Dashboard Statistik Admin - Dokumentasi Lengkap

## Overview

Dashboard Statistik Admin adalah fitur komprehensif yang memungkinkan administrator sistem pelaporan fasilitas umum untuk:
- Memonitor laporan secara real-time
- Menganalisis tren dan distribusi data
- Melihat laporan prioritas dan aktivitas terbaru
- Mendapatkan alert untuk laporan urgent atau overdue
- Export data untuk kebutuhan dokumentasi
- Filter dan analisis data secara fleksibel

## 🎯 Fitur Utama

### 1. Summary Cards
Menampilkan ringkasan statistik utama dalam bentuk kartu yang mudah dipahami:
- **Total Laporan**: Jumlah keseluruhan laporan
- **Menunggu Verifikasi**: Laporan yang belum diverifikasi (status pending)
- **Terverifikasi**: Laporan yang sudah diverifikasi
- **Sedang Diproses**: Laporan dalam tahap pemrosesan
- **Selesai**: Laporan yang sudah selesai ditangani
- **Ditolak**: Laporan yang ditolak

Setiap kartu juga menampilkan:
- Quick stats dengan rata-rata waktu respons
- Completion rate dan jumlah laporan selesai

### 2. Visualisasi Data dengan Grafik

#### Pie Chart - Distribusi Status
Menampilkan proporsi laporan berdasarkan masing-masing status dalam bentuk pie chart yang interaktif.

#### Bar Chart - Perbandingan Kategori
Menampilkan jumlah laporan per kategori dalam bentuk bar chart untuk memudahkan perbandingan.

#### Line Chart - Tren Waktu
Menampilkan tren laporan berdasarkan periode waktu dengan 3 metrik:
- Total laporan per periode
- Laporan yang menunggu
- Laporan yang selesai

Tersedia untuk periode: Harian, Mingguan, Bulanan

### 3. Laporan Prioritas
Menampilkan top laporan yang paling diprioritaskan berdasarkan:
- Jumlah vote/dukungan dari masyarakat (sorting DESC)
- Informasi singkat: judul, kategori, status, tanggal
- Indikator urgensi dengan warna status

### 4. Aktivitas Terbaru
Menampilkan aktivitas sistem real-time:
- **Laporan Baru**: Laporan yang baru masuk ke sistem
- **Perubahan Status**: Update status laporan
- **Komentar Baru**: Komentar terbaru pada laporan

Setiap aktivitas menunjukkan:
- Timestamp (berapa lama yang lalu)
- Judul laporan
- Deskripsi aktivitas
- User yang melakukan aksi (jika ada)

### 5. Alert & Notifikasi
Menampilkan alert visual untuk kasus-kasus urgent:

#### 🚨 Laporan Overdue (Danger Alert)
- Laporan yang tertunda lebih dari 7 hari tanpa diproses
- Ditampilkan dengan warna merah
- Menunjukkan jumlah hari tertunda dan vote count

#### ⚠️ Laporan Prioritas Tinggi (Warning Alert)
- Laporan dengan vote/dukungan lebih dari 10
- Ditampilkan dengan warna kuning
- Menunjukkan vote count dan durasi pending

#### ⏳ Laporan Menunggu (Info Alert)
- Laporan dengan status "menunggu verifikasi"
- Ditampilkan dengan warna biru
- Hanya menampilkan top 5

### 6. Filter & Analisis
Panel filter yang dapat dikembangkan dengan opsi:
- **Filter Status**: Semua status / Menunggu / Diverifikasi / Diproses / Selesai / Ditolak
- **Periode Tren**: Harian / Mingguan / Bulanan
- **Rentang Tanggal**: Dari tanggal dan sampai tanggal
- **Tombol Reset**: Untuk mereset semua filter

### 7. Export Data
Fitur untuk mengexport data laporan ke format:
- **Excel (.xlsx)**: Format spreadsheet dengan header dan styling
- **PDF**: Format dokumen untuk sharing dan dokumentasi

Dialog export menampilkan:
- Opsi format yang tersedia
- Preview filter yang akan diterapkan
- Tombol aksi untuk proses export

### 8. Real-Time Updates (WebSocket)
Dashboard terhubung ke server melalui Socket.io untuk:
- Pembaruan data otomatis tanpa perlu refresh
- Notifikasi real-time untuk laporan baru atau perubahan status
- Koneksi yang stabil dengan auto-reconnect

## 🚀 Cara Menggunakan

### Akses Dashboard Admin
1. Buka aplikasi LaporKota
2. Klik menu **📈 Dashboard Admin** di sidebar
3. Sistem akan memuat data dari server secara otomatis

### Refresh Data
- Klik tombol **🔄 Refresh** di header untuk manual refresh
- Dashboard juga akan auto-update melalui WebSocket

### Menggunakan Filter
1. Klik panel **🔍 Filter & Analisis** untuk membukanya
2. Pilih opsi filter yang diinginkan
3. Data akan otomatis terupdate berdasarkan filter
4. Klik **🔄 Reset Filter** untuk menghapus semua filter

### Export Data
1. Klik tombol **📥 Export Data** di header
2. Pilih format export (Excel atau PDF)
3. Review filter yang akan diterapkan
4. Klik **✓ Export** untuk mendownload file

## 📋 API Endpoints

### Backend APIs

```
GET /api/dashboard/statistics
Mengambil statistik lengkap dashboard
Response: { summary, byStatus, byCategory, avgResponseTime, completedReports }

GET /api/dashboard/priority-reports?limit=10
Mengambil laporan prioritas berdasarkan vote
Response: Array of priority reports dengan vote count

GET /api/dashboard/activities?limit=20
Mengambil aktivitas terbaru (laporan baru, perubahan status, komentar)
Response: Array of activities dengan timestamp

GET /api/dashboard/trends?period=daily
Mengambil tren laporan (daily/weekly/monthly)
Response: Array of trend data dengan breakdown status

GET /api/dashboard/alerts
Mengambil alert untuk laporan urgent/overdue
Response: Array of alerts dengan alert_level (overdue/high_priority/pending)

GET /api/dashboard/chart-data?type=status&days=30
Mengambil data untuk chart
Query params: type (status/category/trend), days (untuk trend)
Response: Array dengan label dan value untuk chart

GET /api/dashboard/filtered-reports?status=&kategori=&dateFrom=&dateTo=&limit=50&offset=0
Mengambil laporan dengan filter
Response: Array of filtered reports

GET /api/dashboard/export?format=excel&status=&kategori=
Export data ke Excel atau PDF
Query params: format (excel/pdf), status, kategori
Response: Blob file untuk download
```

## 🔌 Socket.io Events

### Subscribe Events
```javascript
socket.emit('subscribe:dashboard');     // Subscribe ke dashboard updates
socket.emit('subscribe:report', reportId); // Subscribe ke report specific
```

### Listen Events
```javascript
socket.on('dashboard:update', (data) => {
    // Dashboard data updated
    console.log('Dashboard updated:', data);
});

socket.on('report:update', (data) => {
    // Specific report updated
    console.log('Report updated:', data);
});
```

## 🎨 Desain & UX

### Design Principles
- **Modern & Clean**: Menggunakan desain minimalis dengan gradien dan shadows
- **Responsive**: Fully responsive untuk desktop, tablet, dan mobile
- **Accessible**: Contrast ratio yang baik dan semantic HTML
- **Interactive**: Hover effects dan smooth transitions

### Color Scheme
- **Primary**: #3498db (Biru)
- **Success**: #27ae60 (Hijau)
- **Warning**: #f39c12 (Kuning)
- **Danger**: #e74c3c (Merah)
- **Info**: #2980b9 (Biru Gelap)

### Typography
- Headings: 16-32px, Bold (600-700)
- Body: 13-15px, Regular (400)
- Labels: 12-14px, Semi-bold (500-600)

## 📱 Responsive Design

### Desktop (> 768px)
- Full sidebar navigation
- Multi-column layout untuk charts
- All features visible

### Tablet (768px - 1024px)
- Responsive grid (auto-fit)
- Sidebar dapat disembunyikan
- Charts stacked pada tablet

### Mobile (< 768px)
- 1-column layout
- Mobile sidebar overlay
- Hamburger menu
- Touch-friendly buttons
- Optimized spacing

## 🔧 Instalasi & Setup

### Backend Setup
1. Install dependencies:
```bash
npm install socket.io exceljs pdfkit moment
```

2. Dependencies sudah ditambahkan ke package.json

### Frontend Setup
1. Install dependencies:
```bash
npm install socket.io-client xlsx
```

2. Dependencies sudah ditambahkan ke client/package.json

### Running the Application

Development:
```bash
npm run dev
# Server berjalan di http://localhost:5000
# Client berjalan di http://localhost:3000
```

Production:
```bash
npm run build
npm start
```

## 📊 Data Flow

```
┌─────────────────────────────────────────────────────┐
│                                                     │
│            Admin Dashboard (React)                  │
│                                                     │
│  ┌───────────────────────────────────────────┐    │
│  │ Component: AdminDashboard                 │    │
│  │ ├─ SummaryCards                          │    │
│  │ ├─ ChartSection                          │    │
│  │ ├─ PriorityReports                       │    │
│  │ ├─ RecentActivities                      │    │
│  │ ├─ AlertsSection                         │    │
│  │ ├─ FilterPanel                           │    │
│  │ └─ ExportModal                           │    │
│  └───────────────────────────────────────────┘    │
│                                                     │
│  ┌─ Socket.io ─┐     ┌─ REST API ─┐             │
│  │ Real-time   │     │ On-demand  │             │
│  │ Updates     │     │ Data fetch │             │
│  └─────────────┘     └────────────┘             │
│         │                    │                    │
└─────────┼────────────────────┼──────────────────┘
          │                    │
          ▼                    ▼
    ┌──────────────────────────────────┐
    │                                  │
    │      Express Backend Server      │
    │                                  │
    │  ┌────────────────────────────┐ │
    │  │ DashboardController        │ │
    │  │ ├─ getStatistics()        │ │
    │  │ ├─ getPriorityReports()   │ │
    │  │ ├─ getActivities()        │ │
    │  │ ├─ getTrends()            │ │
    │  │ ├─ getAlerts()            │ │
    │  │ ├─ getChartData()         │ │
    │  │ ├─ exportData()           │ │
    │  │ └─ getFilteredReports()   │ │
    │  └────────────────────────────┘ │
    │                                  │
    │  ┌────────────────────────────┐ │
    │  │ Database (MySQL)           │ │
    │  │ ├─ laporan                 │ │
    │  │ ├─ kategori                │ │
    │  │ ├─ dukungan_laporan        │ │
    │  │ ├─ status_history          │ │
    │  │ └─ komentar                │ │
    │  └────────────────────────────┘ │
    │                                  │
    └──────────────────────────────────┘
```

## 🐛 Troubleshooting

### WebSocket Connection Failed
- Pastikan Socket.io server berjalan
- Check CORS configuration di server.js
- Verify firewall settings

### Export Not Working
- Install ExcelJS dan PDFKit: `npm install exceljs pdfkit`
- Check file permissions
- Verify API endpoint accessible

### Charts Not Displaying
- Ensure Chart.js dan react-chartjs-2 installed
- Check if data coming from API
- Verify browser console for errors

### Real-time Updates Not Working
- Check WebSocket connection in browser DevTools
- Verify client subscribing to correct events
- Check server error logs

## 📚 Additional Resources

- [Chart.js Documentation](https://www.chartjs.org/)
- [React ChartJS 2](https://react-chartjs-2.js.org/)
- [Socket.io Documentation](https://socket.io/docs/)
- [ExcelJS Documentation](https://github.com/exceljs/exceljs)
- [PDFKit Documentation](http://pdfkit.org/)

## 🔐 Security Notes

- All API endpoints should be protected with authentication
- Implement role-based access control (admin only)
- Sanitize date inputs in filter
- Validate export format parameter
- Rate limit export endpoint to prevent abuse

## 📝 Future Enhancements

- [ ] Scheduled reports export
- [ ] Custom dashboard widgets
- [ ] Email notifications
- [ ] Advanced data analytics
- [ ] Performance optimization
- [ ] Caching layer
- [ ] Data backup & recovery
- [ ] API rate limiting
- [ ] Audit logging
- [ ] Multi-language support

---

**Version**: 1.0.0  
**Last Updated**: 2024  
**Developed for**: LaporKota - Sistem Pelaporan Fasilitas Umum
