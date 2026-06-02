# LaporKota - Sistem Pelaporan Kota

![LaporKota Logo](https://via.placeholder.com/300x100?text=LaporKota)

**LaporKota** adalah sistem manajemen laporan kota berbasis web yang membantu admin dalam memonitor dan mengelola laporan masyarakat tentang berbagai masalah publik seperti jalan rusak, sampah menumpuk, lampu jalan mati, banjir, dan masalah fasilitas umum lainnya.

## 🎯 Fitur Utama

### Dashboard Admin
- **Statistik Real-time**: Monitoring total laporan dan status laporan (menunggu, diproses, selesai)
- **Grafik Interaktif**: Visualisasi laporan berdasarkan status dan kategori menggunakan Chart.js
- **Sidebar Navigation**: Navigasi yang user-friendly dan responsif
- **Card Statistik**: Menampilkan ringkasan data dalam kartu yang menarik

### Manajemen Laporan
- **Tabel Laporan Terbaru**: Menampilkan laporan-laporan terbaru dengan informasi lengkap
- **Fitur Pencarian**: Cari laporan berdasarkan judul atau lokasi
- **Filter Dinamis**: Filter berdasarkan status dan kategori laporan
- **Detail Laporan**: Modal untuk melihat detail lengkap laporan
- **Update Status**: Mudah mengubah status laporan (Menunggu → Diproses → Selesai)

### Kategori Laporan
- Infrastruktur (jalan rusak, jembatan, dll)
- Kebersihan (sampah, area kotor, dll)
- Keamanan (kejahatan, insiden, dll)
- Bencana (banjir, gempa, dll)
- Fasilitas Umum (lampu jalan, water fountain, dll)

## 🏗️ Struktur Proyek

```
laporkota/
├── client/                      # Frontend React
│   ├── src/
│   │   ├── components/          # Reusable React components
│   │   │   ├── Sidebar.js
│   │   │   ├── StatisticCard.js
│   │   │   ├── ReportTable.js
│   │   │   ├── SearchFilter.js
│   │   │   ├── StatusUpdateModal.js
│   │   │   ├── ReportDetail.js
│   │   │   └── Charts.js
│   │   ├── pages/               # Page components
│   │   │   └── Dashboard.js
│   │   ├── services/            # API services
│   │   │   ├── api.js
│   │   │   └── laporanService.js
│   │   ├── hooks/               # Custom React hooks
│   │   │   └── useAPI.js
│   │   ├── utils/               # Utility functions
│   │   │   └── helpers.js
│   │   ├── styles/              # Component styles
│   │   ├── App.js               # Main App component
│   │   ├── App.css
│   │   ├── index.js
│   │   └── index.css
│   └── package.json
├── config/
│   └── db.js                    # Database configuration
├── controllers/                 # Business logic
│   ├── LaporanController.js
│   ├── KategoriController.js
│   └── DashboardController.js
├── models/                      # Database models
│   ├── Laporan.js
│   └── Kategori.js
├── routes/                      # API routes
│   ├── laporan.js
│   ├── kategori.js
│   └── dashboard.js
├── utils/                       # Utility functions
│   └── helper.js
├── database/
│   ├── laporkota.sql            # Database schema
│   └── seed.sql                 # Sample data
├── server.js                    # Express server
├── .env                         # Environment variables
├── package.json
└── README.md
```

## 🚀 Instalasi & Setup

### Prerequisites
- Node.js v14+ dan npm
- MySQL 5.7+
- Git

### Quick Start

Lihat **[INSTALLATION.md](./INSTALLATION.md)** untuk panduan instalasi lengkap step-by-step.

**Quick Setup:**
```bash
# 1. Install dependencies
npm install && npm run install-client

# 2. Setup database
mysql -u root -p laporkota < database/laporkota.sql

# 3. Konfigurasi .env (sesuaikan DB credentials)

# 4. Run aplikasi
npm run dev
```

Akses di: **http://localhost:3000**

### Menjalankan dengan Docker (Database & Seeder)
Jika Anda tidak ingin menginstall MySQL secara manual, Anda dapat menggunakan Docker untuk menjalankan Database sekaligus script Seeder-nya (`migrate_auth.js`) secara otomatis:

```bash
# Jalankan Docker Compose
docker-compose up --build -d
```
Perintah ini akan:
1. Membangun dan menjalankan MySQL server.
2. Mengeksekusi file seeding bawaan (`database/init.sql` dan `database/seed.sql`).
3. Menjalankan sebuah kontainer `seeder` sementara (berbasis Node.js) yang akan mengeksekusi `database/migrate_auth.js` guna mengenkripsi seluruh password plain-text dan menyiapkan akun admin.
4. Membuka [Adminer](http://localhost:8080) pada port 8080 untuk manajemen database visual.

Setelah database menyala lewat Docker, Anda cukup menjalankan aplikasi secara lokal dengan:
```bash
npm run dev
```

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Endpoints

#### Dashboard
- `GET /dashboard/statistics` - Get statistics (total, by status, by category)
- `GET /dashboard/overview` - Get dashboard overview
- `GET /dashboard/recent-reports?limit=5` - Get recent reports

#### Laporan
- `GET /laporan?status=menunggu&kategori=KAT_INFRA&search=jalan` - Get all laporan dengan filter
- `GET /laporan/:id` - Get laporan by ID
- `POST /laporan` - Create new laporan
  ```json
  {
    "id_user": "USER_001",
    "id_kategori": "KAT_INFRA",
    "judul_laporan": "Jalan rusak di Jl. Sudirman",
    "lokasi_alamat": "Jl. Sudirman No. 123",
    "latitude": -6.1875,
    "longitude": 106.8320
  }
  ```
- `PUT /laporan/:id` - Update laporan
- `PATCH /laporan/:id/status` - Update laporan status
  ```json
  {
    "status": "diproses"
  }
  ```

#### Kategori
- `GET /kategori` - Get all categories
- `GET /kategori/:id` - Get category by ID
- `POST /kategori` - Create new category
- `PUT /kategori/:id` - Update category
- `DELETE /kategori/:id` - Delete category

## 🎨 Desain & UX

### Warna Palette
```css
--primary: #2563EB (Blue)
--secondary: #10B981 (Green)
--warning: #FFA500 (Orange)
--danger: #EF4444 (Red)
--info: #3B82F6 (Light Blue)
--light: #F3F4F6 (Light Gray)
--gray: #6B7280 (Medium Gray)
--gray-dark: #374151 (Dark Gray)
```

### Responsif Design
- **Desktop**: Full layout dengan sidebar fixed
- **Tablet**: Sidebar dapat ditutup
- **Mobile**: Sidebar menjadi drawer yang bisa dibuka/tutup

## 📱 Component Architecture

### Pages
- **Dashboard** - Main admin dashboard dengan statistik, grafik, dan tabel laporan

### Components
- **Sidebar** - Navigation sidebar dengan menu items
- **StatisticCard** - Card untuk menampilkan statistik
- **ReportTable** - Table untuk daftar laporan dengan sorting
- **SearchFilter** - Search dan filter component
- **ReportDetail** - Modal untuk detail laporan
- **StatusUpdateModal** - Modal untuk update status
- **Charts** - Grafik interaktif (Doughnut, Bar, Line)

### Services & Hooks
- **api.js** - Axios configuration dengan interceptors
- **laporanService.js** - API call functions
- **useAPI.js** - Custom React hooks untuk fetching data

## 🔧 Customization

### Mengubah Warna Tema
Edit `client/src/index.css`:
```css
:root {
  --primary: #your-color;
  --secondary: #your-color;
  /* ... */
}
```

### Menambah Menu Sidebar
Edit `client/src/components/Sidebar.js`:
```javascript
const menuItems = [
  { id: "dashboard", label: "Dashboard", icon: "📊" },
  // Tambah di sini
  { id: "new-menu", label: "New Menu", icon: "🆕" }
];
```

### Mengubah Status Laporan
Edit constant status di `client/src/utils/helpers.js`:
```javascript
const texts = {
  menunggu: "Menunggu Verifikasi",
  diproses: "Sedang Diproses",
  selesai: "Selesai",
  // Tambah status baru di sini
};
```

## 📦 Dependencies

### Backend
```json
{
  "express": "^5.2.1",
  "mysql2": "^3.22.0",
  "cors": "^2.8.6",
  "dotenv": "^17.4.2",
  "nodemon": "^3.1.14",
  "concurrently": "^9.2.1"
}
```

### Frontend
```json
{
  "react": "^19.2.5",
  "react-dom": "^19.2.5",
  "react-router-dom": "^7.2.0",
  "axios": "^1.6.5",
  "chart.js": "^4.4.1",
  "react-chartjs-2": "^5.2.0",
  "date-fns": "^3.0.0"
}
```

## 🚨 Security Checklist

> ⚠️ PENTING: Aplikasi ini adalah development version. Untuk production:

- [ ] Implement JWT Authentication
- [ ] Add role-based access control (RBAC)
- [x] Hash passwords dengan bcrypt
- [ ] Implement server-side input validation
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS untuk domain production
- [ ] Implement rate limiting
- [ ] Add API request logging
- [ ] Setup error monitoring
- [ ] Regular security updates

## 📋 File Penting

| File | Deskripsi |
|------|-----------|
| `.env` | Konfigurasi environment (DB credentials, PORT) |
| `database/laporkota.sql` | Database schema |
| `database/seed.sql` | Sample data untuk testing |
| `server.js` | Entry point backend |
| `client/src/App.js` | Entry point frontend |
| `INSTALLATION.md` | Panduan instalasi lengkap |

## 🐛 Common Issues & Solutions

### Database connection error
```
Error: Database gagal connect
```
**Solusi**: Pastikan MySQL running dan .env config benar

### CORS Error
```
Access to XMLHttpRequest blocked by CORS policy
```
**Solusi**: Check CORS configuration di server.js atau gunakan proxy

### Port already in use
```
Error: listen EADDRINUSE
```
**Solusi**: Ubah PORT di .env atau kill process yang menggunakan port

Lihat **[INSTALLATION.md](./INSTALLATION.md)** untuk troubleshooting lengkap.

## 🎓 Learning Resources

Aplikasi ini cocok untuk belajar:
- ✅ Full-stack web development
- ✅ React.js & React Hooks
- ✅ Express.js & RESTful APIs
- ✅ MySQL & database design
- ✅ Component-based architecture
- ✅ State management
- ✅ Custom React hooks
- ✅ CSS responsive design

## 📖 Dokumentasi Lengkap

- **[INSTALLATION.md](./INSTALLATION.md)** - Panduan instalasi step-by-step
- **[API.md](./API.md)** - Detail endpoint (jika tersedia)
- Lihat komentar di source code untuk explanations

## 🤝 Contributing

Contributions are welcome! Silakan:
1. Fork repository
2. Buat feature branch
3. Commit changes
4. Push ke branch
5. Buat Pull Request

## 📄 License

MIT License - Bebas digunakan untuk project personal atau komersial

## 👨‍💻 Author

Dibuat sebagai project pembelajaran untuk mahasiswa

## 📞 Support

Untuk pertanyaan atau issues, silakan buat issue di repository ini.

---

**Happy Coding!** 🚀

Dikembangkan dengan ❤️ untuk membuat sistem pelaporan yang lebih baik.


## Install

- npm install
- npm run install-client

## Run Dev

npm run dev

## Build Production

- npm run build
- npm start

## Database

Import file SQL yang tersedia
