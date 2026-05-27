# LaporKota

Aplikasi pelaporan fasilitas kota berbasis web. Aplikasi ini memungkinkan warga untuk melaporkan kerusakan fasilitas kota secara online, dan memungkinkan petugas/admin untuk menindaklanjuti laporan tersebut secara efisien.

## 📁 Struktur Folder Project

- `/client` : Berisi source code frontend yang dibangun menggunakan React.js.
- `/controllers` : Berisi logika backend (Node.js/Express) untuk menangani request dari frontend.
- `/models` : Berisi file interaksi dan query langsung ke database MySQL.
- `/routes` : Berisi definisi endpoint API (routing) backend.
- `/middleware` : Berisi fungsi penengah seperti autentikasi token (JWT) dan upload file.
- `/database` : Berisi file SQL untuk inisialisasi tabel (`init.sql`) dan data awal/dummy (`seed.sql`).
- `/public` : Tempat penyimpanan file statis (seperti foto bukti laporan yang diupload).

## 🛠️ Persiapan (Prerequisites)

Sebelum menjalankan project ini, pastikan Anda telah menginstal:
1. **Node.js** (versi 16 atau lebih baru)
2. **Docker Desktop** (direkomendasikan untuk otomatisasi database) ATAU **XAMPP** (jika ingin manual).
3. **Git** (untuk clone repository).

## 🚀 Langkah Instalasi & Menjalankan Aplikasi

Ikuti langkah-langkah di bawah ini secara berurutan:

### 1. Setup Environment
1. Buka terminal dan clone repository ini.
2. Masuk ke folder root project (`cd laporkota`).
3. Duplikat file `.env.example` dan ubah namanya menjadi `.env`.
4. Sesuaikan isi `.env` jika diperlukan (secara default sudah dikonfigurasi untuk berjalan dengan Docker di port 3307).

### 2. Install Dependensi (Library)
Buka terminal di dalam folder root (`laporkota`) lalu jalankan perintah berikut secara berurutan:
```bash
npm install          # Menginstall library untuk backend
npm run install-client # Menginstall library untuk frontend
```

### 3. Menjalankan Database (Pilih salah satu)

**Metode A: Menggunakan Docker (Rekomendasi)**
1. Pastikan Docker Desktop berjalan.
2. Pada terminal di folder root, jalankan:
   ```bash
   docker-compose up -d
   ```
   *(Ini otomatis menyalakan MySQL di port 3307 dan membuat tabel dari `init.sql`).*
3. Masukkan data dummy awal (seeder) agar Anda bisa langsung login:
   ```bash
   docker exec -i laporkota_db mysql -u root -ppassword123 laporkota < database/seed.sql
   ```

**Metode B: Menggunakan XAMPP**
1. Nyalakan modul MySQL pada XAMPP.
2. Buka phpMyAdmin (`http://localhost/phpmyadmin`).
3. Buat database baru bernama `laporkota`.
4. Menu Import -> Upload file `database/init.sql`.
5. Menu Import -> Upload file `database/seed.sql` untuk data dummy.
6. **Penting:** Ubah baris `DB_PORT=3307` di file `.env` menjadi `DB_PORT=3306`.

### 4. Menjalankan Aplikasi

Gunakan dua terminal terpisah agar lebih rapi.

**A. Menjalankan Backend**
Buka terminal pertama di folder root, jalankan:
```bash
npm run dev:backend
```

**B. Menjalankan Frontend**
Buka terminal kedua di folder root, jalankan:
```bash
npm run run dev:frontend
```
*(Frontend otomatis terbuka di `http://localhost:3000`).*

---

## 🔑 Akses Portal
- **Dashboard Warga (Utama):** `http://localhost:3000/`
- **Portal Admin & Petugas:** `http://localhost:3000/admin/login` (Untuk manajemen laporan)
