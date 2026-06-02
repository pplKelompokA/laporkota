# Panduan Instalasi LaporKota

## 📋 Daftar Isi
1. [Requirements](#requirements)
2. [Instalasi Backend](#instalasi-backend)
3. [Instalasi Frontend](#instalasi-frontend)
4. [Konfigurasi Database](#konfigurasi-database)
5. [Menjalankan Aplikasi](#menjalankan-aplikasi)
6. [Troubleshooting](#troubleshooting)

## Requirements

Pastikan Anda sudah install:
- **Node.js** (v14 atau lebih baru) - [Download](https://nodejs.org)
- **npm** (biasanya include dengan Node.js)
- **MySQL Server** (v5.7 atau lebih baru) - [Download](https://www.mysql.com/downloads/mysql/)
- **Git** - [Download](https://git-scm.com)

### Verifikasi Installation

```bash
# Cek Node.js version
node --version

# Cek npm version
npm --version

# Cek MySQL version (login dulu)
mysql --version
```

## Instalasi Backend

### 1. Setup Project Root

```bash
# Buka terminal/command prompt
cd C:\Users\Shafa\Downloads\laporkota

# Install backend dependencies
npm install
```

### 2. Konfigurasi Environment Variables

Buat file `.env` di root directory dengan content:

```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=laporkota
NODE_ENV=development
```

**Catatan**: 
- `DB_PASSWORD` kosong jika MySQL Anda tidak punya password
- Sesuaikan nilai dengan konfigurasi MySQL Anda
- Jangan commit `.env` file ke git

## Instalasi Frontend

### 1. Install Dependencies

```bash
# Dari root directory
npm run install-client

# Atau manual:
cd client
npm install
cd ..
```

### 2. Konfigurasi API Base URL (Optional)

Buat file `.env` di `client/` jika ingin custom API URL:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

## Konfigurasi Database

### 1. Login ke MySQL

```bash
mysql -u root -p
```

Jika tidak ada password, cukup tekan Enter saat diminta password.

### 2. Jalankan Schema SQL

```sql
-- Copy-paste seluruh konten dari database/laporkota.sql
-- Atau gunakan command:
```

Alternatif menggunakan command line:

```bash
# Windows
mysql -u root -p laporkota < database\laporkota.sql

# Mac/Linux
mysql -u root -p laporkota < database/laporkota.sql
```

### 3. Insert Sample Data (Optional)

```bash
# Windows
mysql -u root -p laporkota < database\seed.sql

# Mac/Linux
mysql -u root -p laporkota < database/seed.sql
```

### 4. Verifikasi Database

```bash
# Login MySQL
mysql -u root -p

# Di MySQL console
use laporkota;
show tables;

# Lihat kategori
select * from kategori;

# Lihat roles
select * from roles;

# Exit
exit
```

## Menjalankan Aplikasi

### Opsi 1: Development Mode (Recommended)

Dari root directory, jalankan kedua server sekaligus:

```bash
npm run dev
```

Output yang akan terlihat:
```
> concurrently "nodemon server.js" "npm start --prefix client"

[0] 🚀 Server berjalan di http://localhost:5000
[1] Environment: development
[1] On Your Network: http://192.168.x.x:3000
[1] 
[1] Compiled successfully!
```

### Opsi 2: Jalankan Secara Terpisah

**Terminal 1 - Backend:**
```bash
npm start
# atau
node server.js
```

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

### Akses Aplikasi

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000/api
- **Health Check**: http://localhost:5000/api/health

## Testing API

### Using cURL

Test health endpoint:
```bash
curl http://localhost:5000/api/health
```

Get all categories:
```bash
curl http://localhost:5000/api/kategori
```

Get dashboard statistics:
```bash
curl http://localhost:5000/api/dashboard/statistics
```

### Using Postman

1. Download [Postman](https://www.postman.com/downloads/)
2. Buat new request
3. Set method ke GET
4. URL: `http://localhost:5000/api/laporan`
5. Klik Send

## Troubleshooting

### Error: "Cannot find module 'express'"

**Solusi:**
```bash
# Buat sure sudah di root directory
npm install
```

### Error: "ECONNREFUSED" / Database connection failed

**Penyebab**: MySQL tidak running atau konfigurasi salah

**Solusi**:
```bash
# Windows - Start MySQL Service
net start MySQL80

# Mac/Linux - Start MySQL
brew services start mysql
# atau
sudo systemctl start mysql

# Verify MySQL running
mysql -u root -p -e "SELECT 1"
```

### Error: "Error: listen EADDRINUSE"

**Penyebab**: Port 5000 atau 3000 sudah digunakan

**Solusi** (Windows):
```bash
# Find process using port 5000
netstat -ano | findstr :5000

# Kill process (ganti PID dengan nilai dari output di atas)
taskkill /PID <PID> /F

# Atau ubah PORT di .env
PORT=5001
```

**Solusi** (Mac/Linux):
```bash
# Find process using port 5000
lsof -i :5000

# Kill process
kill -9 <PID>
```

### Error: "Access denied for user 'root'@'localhost'"

**Penyebab**: Password MySQL salah atau user tidak ada

**Solusi**:
```bash
# Reset MySQL root password (Windows)
# 1. Stop MySQL service
net stop MySQL80

# 2. Start MySQL with --skip-grant-tables
mysqld --skip-grant-tables

# 3. Di terminal lain, connect tanpa password
mysql -u root

# 4. Update root password
FLUSH PRIVILEGES;
ALTER USER 'root'@'localhost' IDENTIFIED BY '';
EXIT;

# 5. Restart MySQL normally
net start MySQL80
```

### Error: "Unknown database 'laporkota'"

**Solusi:**
```bash
# Check database exists
mysql -u root -p -e "SHOW DATABASES;"

# Jika tidak ada, jalankan schema:
mysql -u root -p < database\laporkota.sql
```

### Frontend tidak bisa connect ke Backend

**Penyebab**: CORS error atau backend tidak running

**Solusi**:
1. Pastikan backend running di port 5000
2. Check browser console untuk CORS error
3. Verify API URL di `client/src/services/api.js`

### Application berjalan lambat

**Penyebab**: Banyak data atau query tidak optimal

**Solusi**:
1. Jika banyak data, implementkan pagination
2. Check database query di MySQL
3. Optimize database indexes

## Setup Production

### 1. Build Frontend

```bash
cd client
npm run build

# Hasil build ada di client/build
```

### 2. Configure Backend untuk Serve React

Update `server.js`:
```javascript
// Serve React static files
app.use(express.static(path.join(__dirname, "client/build")));

// Serve index.html untuk semua route
app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "client/build", "index.html"));
});
```

### 3. Deploy ke Server

```bash
# Install production dependencies only
npm install --production

# Start server
node server.js
```

## Next Steps

1. ✅ Database sudah setup
2. ✅ Backend sudah running
3. ✅ Frontend sudah running
4. ⏭️ Login ke http://localhost:3000
5. ⏭️ Explore dashboard dan fitur-fiturnya
6. ⏭️ Baca dokumentasi lengkap di README.md

## Bantuan Lebih Lanjut

- Lihat file `README.md` untuk dokumentasi lengkap
- Check API endpoints di documentation
- Debug dengan opening browser console (F12)
- Check backend logs di terminal

---

**Selamat menggunakan LaporKota!** 🎉
