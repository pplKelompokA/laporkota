# 🚀 Setup Guide - Admin Dashboard

## Prerequisites
- Node.js v14+
- npm atau yarn
- MySQL Server running
- Git (opsional)

## Quick Start

### 1. Install Backend Dependencies

```bash
# Di root directory project
npm install socket.io exceljs pdfkit moment
```

### 2. Install Frontend Dependencies

```bash
# Di client directory
npm install socket.io-client xlsx
```

### 3. Konfigurasi Environment

Pastikan `.env` file sudah benar dengan:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=laporkota
PORT=5000
NODE_ENV=development
```

### 4. Database Setup

Pastikan database sudah dibuat dengan schema yang benar:
```bash
# Import database schema jika belum
mysql -u root -p laporkota < database/laporkota.sql
```

### 5. Run Application

**Development Mode:**
```bash
npm run dev
```

This akan menjalankan:
- Backend server: http://localhost:5000
- Frontend dev server: http://localhost:3000
- WebSocket: ws://localhost:5000

**Production Mode:**
```bash
# Build frontend
npm run build

# Start server
npm start
```

## 6. Akses Dashboard Admin

1. Buka browser ke: http://localhost:3000
2. Klik menu **📈 Dashboard Admin** di sidebar
3. Dashboard akan memuat semua data otomatis

## Troubleshooting Setup

### Error: Cannot find module 'socket.io'
```bash
npm install socket.io --save
```

### Error: Cannot find module 'exceljs'
```bash
npm install exceljs --save
```

### Error: WebSocket connection failed
- Verify server running: http://localhost:5000/api/health
- Check if port 5000 available
- Verify no firewall blocking

### Error: Database connection failed
- Verify MySQL server running
- Check `.env` credentials
- Verify database exists

### Charts not displaying
```bash
npm install chart.js react-chartjs-2 --save --prefix client
```

## File Structure

```
laporkota/
├── server.js                          # Main server with Socket.io
├── config/
│   └── db.js                         # Database configuration
├── controllers/
│   └── DashboardController.js        # ✨ NEW - Dashboard logic
├── routes/
│   └── dashboard.js                  # ✨ NEW - Dashboard routes
├── models/
│   ├── Laporan.js
│   └── Kategori.js
├── utils/
│   └── helper.js
├── database/
│   ├── laporkota.sql
│   └── seed.sql
├── client/
│   ├── src/
│   │   ├── pages/
│   │   │   ├── Dashboard.js
│   │   │   └── AdminDashboard.js      # ✨ NEW - Main dashboard
│   │   ├── components/
│   │   │   ├── dashboard/              # ✨ NEW - Dashboard components
│   │   │   │   ├── SummaryCards.js
│   │   │   │   ├── ChartSection.js
│   │   │   │   ├── PriorityReports.js
│   │   │   │   ├── RecentActivities.js
│   │   │   │   ├── AlertsSection.js
│   │   │   │   ├── FilterPanel.js
│   │   │   │   └── ExportModal.js
│   │   │   ├── Sidebar.js             # Updated with new route
│   │   │   └── ...
│   │   ├── services/
│   │   │   ├── laporanService.js
│   │   │   └── dashboardService.js    # ✨ NEW - API calls
│   │   ├── styles/
│   │   │   ├── AdminDashboard.css     # ✨ NEW
│   │   │   ├── components/             # ✨ NEW - Component styles
│   │   │   │   ├── SummaryCards.css
│   │   │   │   ├── ChartSection.css
│   │   │   │   ├── PriorityReports.css
│   │   │   │   ├── RecentActivities.css
│   │   │   │   ├── AlertsSection.css
│   │   │   │   ├── FilterPanel.css
│   │   │   │   └── ExportModal.css
│   │   │   └── ...
│   │   ├── App.js                     # Updated with new route
│   │   └── index.js
│   └── package.json                   # Updated dependencies
├── package.json                       # Updated dependencies
├── ADMIN_DASHBOARD_DOCS.md            # ✨ NEW - Full documentation
└── ADMIN_DASHBOARD_SETUP.md           # ✨ NEW - This file
```

## Testing Checklist

- [ ] Backend server starts without errors
- [ ] Frontend can connect to backend
- [ ] WebSocket connection established
- [ ] Summary cards displaying correct data
- [ ] Charts rendering correctly
- [ ] Filter panel working
- [ ] Priority reports showing correct data
- [ ] Activities stream updating
- [ ] Alerts displaying correctly
- [ ] Export to Excel working
- [ ] Export to PDF working
- [ ] Real-time updates working (try adding new report while dashboard open)
- [ ] Responsive design on mobile/tablet
- [ ] No console errors

## Performance Tips

1. **Database Queries**: Indexed columns for faster queries
   - `laporan.id_laporan`
   - `laporan.status_laporan`
   - `laporan.tanggal_laporan`
   - `dukungan_laporan.id_laporan`

2. **Frontend Optimization**:
   - Components are using React.memo for memoization
   - CSS is using CSS modules for scoping
   - Charts are optimized for rendering

3. **Real-time Optimization**:
   - Socket.io with automatic reconnection
   - Minimal data transfer
   - Efficient event handling

## Common Use Cases

### Use Case 1: Morning Briefing
Admin ingin melihat overview laporan setiap pagi.

**Steps:**
1. Buka Admin Dashboard
2. Lihat Summary Cards untuk ringkasan
3. Lihat Alerts untuk urgent items
4. Check Trend chart untuk insight

### Use Case 2: Weekly Report
Admin perlu membuat laporan mingguan.

**Steps:**
1. Set filter periode mingguan
2. Apply filter status sesuai kebutuhan
3. Klik Export Excel
4. Share file dengan stakeholders

### Use Case 3: Priority Analysis
Admin ingin fokus pada laporan paling penting.

**Steps:**
1. Buka Priority Reports section
2. Lihat laporan dengan vote tertinggi
3. Check status dan kategori
4. Take action sesuai kebutuhan

### Use Case 4: Problem Investigation
Admin menginvestigasi laporan overdue.

**Steps:**
1. Lihat Alerts section
2. Klik laporan overdue
3. Check aktivitas/history laporan
4. Update status atau take action

## API Testing

Gunakan tools seperti Postman atau curl untuk test API:

```bash
# Get statistics
curl http://localhost:5000/api/dashboard/statistics

# Get priority reports
curl http://localhost:5000/api/dashboard/priority-reports?limit=5

# Get activities
curl http://localhost:5000/api/dashboard/activities?limit=10

# Get trends
curl http://localhost:5000/api/dashboard/trends?period=daily

# Get alerts
curl http://localhost:5000/api/dashboard/alerts

# Export Excel
curl http://localhost:5000/api/dashboard/export?format=excel \
  -o laporan.xlsx

# Export PDF
curl http://localhost:5000/api/dashboard/export?format=pdf \
  -o laporan.pdf
```

## Support & Feedback

Jika ada error atau pertanyaan:

1. Check browser console (F12)
2. Check server logs
3. Verify all dependencies installed
4. Check database connection
5. Verify Socket.io connection

## Next Steps

After setup is complete:

1. **Customize**: Modify colors, text, dan layout sesuai brand
2. **Authentication**: Add role-based access control
3. **Notifications**: Implement email notifications
4. **Caching**: Add Redis for better performance
5. **Monitoring**: Add monitoring dan logging

---

**Need help?** Check ADMIN_DASHBOARD_DOCS.md untuk dokumentasi lengkap.
