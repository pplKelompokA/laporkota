# LaporKota API Documentation

## Base URL
```
http://localhost:5000/api
```

## Response Format

Semua API responses menggunakan format JSON berikut:

### Success Response
```json
{
  "success": true,
  "message": "Success message",
  "data": { /* actual data */ },
  "timestamp": "2024-04-21T10:30:00.000Z"
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error message",
  "data": null,
  "errors": { /* error details */ },
  "timestamp": "2024-04-21T10:30:00.000Z"
}
```

---

## Dashboard Endpoints

### Get Statistics
Mendapatkan statistik dashboard (total laporan, by status, by category).

**Request:**
```
GET /dashboard/statistics
```

**Response:**
```json
{
  "success": true,
  "message": "Statistik dashboard berhasil diambil",
  "data": {
    "totalLaporan": 5,
    "byStatus": {
      "menunggu": 2,
      "diproses": 2,
      "selesai": 1
    },
    "byCategory": {
      "Infrastruktur": 2,
      "Kebersihan": 1,
      "Fasilitas Umum": 2
    }
  }
}
```

### Get Dashboard Overview
Mendapatkan ringkasan dashboard dengan recent reports.

**Request:**
```
GET /dashboard/overview
```

**Response:**
```json
{
  "success": true,
  "message": "Dashboard overview berhasil diambil",
  "data": {
    "total": 5,
    "statusBreakdown": {
      "menunggu": 2,
      "diproses": 2,
      "selesai": 1
    },
    "recentReports": [
      {
        "id_laporan": "LPR_001",
        "judul_laporan": "Jalan rusak parah",
        "status_laporan": "diproses",
        "tanggal_laporan": "2024-04-15T08:30:00.000Z"
      }
    ]
  }
}
```

### Get Recent Reports
Mendapatkan laporan terbaru.

**Request:**
```
GET /dashboard/recent-reports?limit=5
```

**Query Parameters:**
- `limit` (optional, default: 5) - Jumlah laporan yang ditampilkan

**Response:**
```json
{
  "success": true,
  "message": "Laporan terbaru berhasil diambil",
  "data": [
    {
      "id_laporan": "LPR_001",
      "judul_laporan": "Jalan rusak parah di depan sekolah",
      "nama_kategori": "Infrastruktur",
      "status_laporan": "diproses",
      "tanggal_laporan": "2024-04-15T08:30:00.000Z"
    }
  ]
}
```

---

## Laporan Endpoints

### Get All Laporan
Mendapatkan daftar laporan dengan filter dan pagination.

**Request:**
```
GET /laporan?status=menunggu&kategori=KAT_INFRA&search=jalan&limit=10&offset=0
```

**Query Parameters:**
- `status` (optional) - Filter by status: `menunggu`, `diproses`, `selesai`
- `kategori` (optional) - Filter by category ID
- `search` (optional) - Search by judul or lokasi
- `limit` (optional, default: 10) - Jumlah records per page
- `offset` (optional, default: 0) - Pagination offset

**Response:**
```json
{
  "success": true,
  "message": "Data laporan berhasil diambil",
  "data": {
    "data": [
      {
        "id_laporan": "LPR_001",
        "judul_laporan": "Jalan rusak parah di depan sekolah",
        "lokasi_alamat": "Jl. Pendidikan No. 10",
        "nama_kategori": "Infrastruktur",
        "status_laporan": "diproses",
        "tanggal_laporan": "2024-04-15T08:30:00.000Z",
        "nama_user": "Budi Santoso"
      }
    ],
    "pagination": {
      "total": 5,
      "limit": 10,
      "offset": 0
    }
  }
}
```

### Get Laporan by ID
Mendapatkan detail laporan berdasarkan ID.

**Request:**
```
GET /laporan/:id
```

**URL Parameters:**
- `id` (required) - ID Laporan

**Response:**
```json
{
  "success": true,
  "message": "Detail laporan berhasil diambil",
  "data": {
    "id_laporan": "LPR_001",
    "judul_laporan": "Jalan rusak parah di depan sekolah",
    "lokasi_alamat": "Jl. Pendidikan No. 10",
    "latitude": -6.2088,
    "longitude": 106.8456,
    "nama_kategori": "Infrastruktur",
    "status_laporan": "diproses",
    "tanggal_laporan": "2024-04-15T08:30:00.000Z",
    "tanggal_verifikasi": "2024-04-16T09:00:00.000Z",
    "tanggal_selesai": null,
    "nama_user": "Budi Santoso",
    "email_user": "budi@email.com"
  }
}
```

### Create Laporan
Membuat laporan baru.

**Request:**
```
POST /laporan
Content-Type: application/json

{
  "id_user": "USER_001",
  "id_kategori": "KAT_INFRA",
  "judul_laporan": "Jalan rusak di Jl. Sudirman",
  "lokasi_alamat": "Jl. Sudirman No. 123",
  "latitude": -6.1875,
  "longitude": 106.8320
}
```

**Request Body:**
- `id_user` (required) - ID User yang melaporkan
- `id_kategori` (required) - ID Kategori
- `judul_laporan` (required) - Judul laporan
- `lokasi_alamat` (required) - Alamat lokasi
- `latitude` (optional) - Koordinat latitude
- `longitude` (optional) - Koordinat longitude

**Response:**
```json
{
  "success": true,
  "message": "Laporan berhasil dibuat",
  "data": {
    "id_laporan": "LPR_NEW123",
    "id_user": "USER_001",
    "id_kategori": "KAT_INFRA",
    "judul_laporan": "Jalan rusak di Jl. Sudirman",
    "status_laporan": "menunggu"
  }
}
```

### Update Laporan
Mengupdate data laporan.

**Request:**
```
PUT /laporan/:id
Content-Type: application/json

{
  "judul_laporan": "Updated title",
  "lokasi_alamat": "Updated address",
  "id_kategori": "KAT_KEBERSIHAN"
}
```

**URL Parameters:**
- `id` (required) - ID Laporan

**Request Body:**
- `judul_laporan` (required)
- `lokasi_alamat` (required)
- `id_kategori` (required)

**Response:**
```json
{
  "success": true,
  "message": "Laporan berhasil diperbarui"
}
```

### Update Laporan Status
Mengubah status laporan.

**Request:**
```
PATCH /laporan/:id/status
Content-Type: application/json

{
  "status": "diproses"
}
```

**URL Parameters:**
- `id` (required) - ID Laporan

**Request Body:**
- `status` (required) - Status baru: `menunggu`, `diproses`, `selesai`

**Response:**
```json
{
  "success": true,
  "message": "Status laporan berhasil diperbarui",
  "data": {
    "id_laporan": "LPR_001",
    "status_laporan": "diproses"
  }
}
```

---

## Kategori Endpoints

### Get All Kategori
Mendapatkan daftar semua kategori aktif.

**Request:**
```
GET /kategori
```

**Response:**
```json
{
  "success": true,
  "message": "Data kategori berhasil diambil",
  "data": [
    {
      "id_kategori": "KAT_INFRA",
      "nama_kategori": "Infrastruktur",
      "deskripsi_kategori": "Laporan mengenai jalan rusak, jembatan, dll",
      "status_kategori": "aktif",
      "created_at": "2024-04-21T00:00:00.000Z"
    }
  ]
}
```

### Get Kategori by ID
Mendapatkan kategori berdasarkan ID.

**Request:**
```
GET /kategori/:id
```

**URL Parameters:**
- `id` (required) - ID Kategori

**Response:**
```json
{
  "success": true,
  "message": "Data kategori berhasil diambil",
  "data": {
    "id_kategori": "KAT_INFRA",
    "nama_kategori": "Infrastruktur",
    "deskripsi_kategori": "Laporan mengenai jalan rusak, jembatan, dll",
    "status_kategori": "aktif"
  }
}
```

### Create Kategori
Membuat kategori baru.

**Request:**
```
POST /kategori
Content-Type: application/json

{
  "nama_kategori": "Kategori Baru",
  "deskripsi_kategori": "Deskripsi kategori"
}
```

**Request Body:**
- `nama_kategori` (required) - Nama kategori
- `deskripsi_kategori` (optional) - Deskripsi kategori

**Response:**
```json
{
  "success": true,
  "message": "Kategori berhasil dibuat"
}
```

### Update Kategori
Mengupdate kategori.

**Request:**
```
PUT /kategori/:id
Content-Type: application/json

{
  "nama_kategori": "Infrastruktur Updated",
  "deskripsi_kategori": "Updated description",
  "status_kategori": "aktif"
}
```

**URL Parameters:**
- `id` (required) - ID Kategori

**Response:**
```json
{
  "success": true,
  "message": "Kategori berhasil diperbarui"
}
```

### Delete Kategori
Menghapus kategori (soft delete - set status to tidak_aktif).

**Request:**
```
DELETE /kategori/:id
```

**URL Parameters:**
- `id` (required) - ID Kategori

**Response:**
```json
{
  "success": true,
  "message": "Kategori berhasil dihapus"
}
```

---

## Health Check

### Server Health
Check apakah server running.

**Request:**
```
GET /api/health
```

**Response:**
```json
{
  "status": "Server is running",
  "timestamp": "2024-04-21T10:30:00.000Z"
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "success": false,
  "message": "Field yang diperlukan tidak lengkap",
  "errors": {
    "missing": ["judul_laporan", "lokasi_alamat"]
  }
}
```

### 404 Not Found
```json
{
  "success": false,
  "message": "Laporan tidak ditemukan",
  "data": null
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "message": "Terjadi kesalahan",
  "errors": { /* error details */ }
}
```

---

## Testing dengan cURL

### Test Health Endpoint
```bash
curl http://localhost:5000/api/health
```

### Get All Kategori
```bash
curl http://localhost:5000/api/kategori
```

### Get Dashboard Statistics
```bash
curl http://localhost:5000/api/dashboard/statistics
```

### Filter Laporan
```bash
curl "http://localhost:5000/api/laporan?status=menunggu&limit=10"
```

### Create Laporan
```bash
curl -X POST http://localhost:5000/api/laporan \
  -H "Content-Type: application/json" \
  -d '{
    "id_user": "USER_001",
    "id_kategori": "KAT_INFRA",
    "judul_laporan": "Jalan rusak",
    "lokasi_alamat": "Jl. Sudirman"
  }'
```

### Update Status
```bash
curl -X PATCH http://localhost:5000/api/laporan/LPR_001/status \
  -H "Content-Type: application/json" \
  -d '{"status": "diproses"}'
```

---

## Notes

- Semua timestamp dalam format ISO 8601 UTC
- ID yang di-generate menggunakan format: `PREFIX_RANDOM_HEX`
- Status laporan: `menunggu`, `diproses`, `selesai`
- Pagination menggunakan offset-based approach
- Sorting bisa dilakukan di frontend (data sudah ada)

---

Last Updated: April 21, 2024
