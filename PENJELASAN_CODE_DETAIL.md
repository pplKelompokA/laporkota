# 🎓 Penjelasan Code - Dashboard Admin Filter

Panduan ini menjelaskan setiap bagian code untuk membantu pemahaman lebih mendalam.

---

## 📂 Backend - Database Setup

### File: `database/setup.sql`

#### Bagian 1: Create Database
```sql
CREATE DATABASE IF NOT EXISTS laporkota;
USE laporkota;
```
- `IF NOT EXISTS` - Jangan error jika database sudah ada
- `USE laporkota` - Pilih database untuk query selanjutnya

#### Bagian 2: Create Table
```sql
CREATE TABLE IF NOT EXISTS laporan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    judul VARCHAR(255) NOT NULL,
    deskripsi LONGTEXT,
    kategori VARCHAR(100) NOT NULL,
    status ENUM('Pending', 'Valid', 'Invalid') DEFAULT 'Pending',
    tanggal DATETIME DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kategori (kategori),
    INDEX idx_status (status),
    INDEX idx_tanggal (tanggal)
);
```

**Penjelasan Setiap Field:**
- `id INT AUTO_INCREMENT PRIMARY KEY` - ID unik yang auto increment
- `judul VARCHAR(255) NOT NULL` - Judul laporan (max 255 karakter, wajib)
- `deskripsi LONGTEXT` - Deskripsi panjang (boleh kosong)
- `kategori VARCHAR(100) NOT NULL` - Kategori (wajib ada)
- `status ENUM(...)` - Status hanya bisa salah satu dari 3 pilihan
- `DEFAULT CURRENT_TIMESTAMP` - Otomatis isi dengan waktu saat ini
- `INDEX idx_*` - Indexes untuk mempercepat query WHERE

#### Bagian 3: Insert Dummy Data
```sql
INSERT INTO laporan (judul, deskripsi, kategori, status, tanggal) VALUES
('Jalan Berlubang di Jalan Merdeka', '...', 'Infrastruktur', 'Valid', '2026-01-05'),
...
```
- Menambah 20 data sample untuk testing
- Setiap insert otomatis isi `created_at` dan `updated_at`

---

## 🔧 Backend - Model Layer

### File: `models/Laporan.js`

#### Method 1: getAll() - Dengan Filter
```javascript
getAll: (filters = {}, callback) => {
    let query = "SELECT * FROM laporan WHERE 1=1";
    const params = [];

    // Filter search
    if (filters.search) {
        query += " AND judul LIKE ?";
        params.push(`%${filters.search}%`);
    }

    // Filter status
    if (filters.status && filters.status !== 'semua') {
        query += " AND status = ?";
        params.push(filters.status);
    }

    // Filter kategori
    if (filters.kategori && filters.kategori !== 'semua') {
        query += " AND kategori = ?";
        params.push(filters.kategori);
    }

    query += " ORDER BY tanggal DESC";

    if (filters.limit) {
        query += " LIMIT ? OFFSET ?";
        params.push(filters.limit, filters.offset || 0);
    }

    db.query(query, params, callback);
}
```

**Penjelasan:**
- `WHERE 1=1` - Trick untuk mudah menambah kondisi dengan AND
- `LIKE ?` - Search dengan pattern matching (case-insensitive di MySQL)
- `%${filters.search}%` - Wildcard untuk partial match
- `?` - Parameterized query untuk prevent SQL injection
- `ORDER BY tanggal DESC` - Urutkan terbaru dulu
- `LIMIT ? OFFSET ?` - Pagination

**Kenapa Parameterized Query?**
```javascript
// ❌ BAHAYA - SQL Injection
query = `SELECT * FROM laporan WHERE judul = '${search}'`

// ✅ AMAN - Parameterized
query = `SELECT * FROM laporan WHERE judul = ?`
params = [search]
```

#### Method 2: getStatusOptions() - Dropdown Dinamis
```javascript
getStatusOptions: (callback) => {
    const query = "SELECT DISTINCT status FROM laporan ORDER BY status";
    db.query(query, callback);
}
```
- `DISTINCT` - Hanya ambil nilai unik (tidak ada duplikat)
- Hasilnya bisa langsung pakai untuk dropdown

#### Method 3: getTotal() - Dengan Filter
```javascript
getTotal: (filters = {}, callback) => {
    let query = "SELECT COUNT(*) as total FROM laporan WHERE 1=1";
    const params = [];

    // Same filter logic as getAll...
    if (filters.search) {
        query += " AND judul LIKE ?";
        params.push(`%${filters.search}%`);
    }
    // ... dst

    db.query(query, params, callback);
}
```
- `COUNT(*)` - Hitung jumlah records
- Digunakan untuk pagination info

---

## 🎮 Backend - Controller Layer

### File: `controllers/LaporanController.js`

#### Method: getAll() - Main Request Handler
```javascript
exports.getAll = (req, res) => {
    // 1. Extract & prepare filters
    const filters = {
        search: req.query.search || "",
        status: req.query.status || "semua",
        kategori: req.query.kategori || "semua",
        limit: parseInt(req.query.limit) || 10,
        offset: parseInt(req.query.offset) || 0
    };

    // 2. Call model
    LaporanModel.getAll(filters, (err, results) => {
        if (err) {
            // Error handling
            return res.status(500).json({
                success: false,
                message: "Error mengambil data laporan",
                error: err.message
            });
        }

        // 3. Get total count
        LaporanModel.getTotal(filters, (totalErr, totalResults) => {
            if (totalErr) {
                return res.status(500).json({
                    success: false,
                    message: "Error menghitung total",
                    error: totalErr.message
                });
            }

            // 4. Send response
            res.json({
                success: true,
                message: "Data laporan berhasil diambil",
                data: results,
                pagination: {
                    total: totalResults[0].total,
                    limit: filters.limit,
                    offset: filters.offset,
                    page: Math.floor(filters.offset / filters.limit) + 1
                }
            });
        });
    });
};
```

**Penjelasan Flow:**
1. **Extract** query params dari request
2. **Validate** dengan default values
3. **Call** model.getAll() dengan filters
4. **Handle** error jika ada
5. **Get** total count untuk pagination
6. **Send** JSON response dengan data & pagination info

**HTTP Status Codes:**
- `200` - OK (berhasil)
- `500` - Internal Server Error (error di server)
- `404` - Not Found (data tidak ada)
- `400` - Bad Request (input salah)

---

## 🛣️ Backend - Routes

### File: `routes/laporan.js`

```javascript
const express = require("express");
const router = express.Router();
const LaporanController = require("../controllers/LaporanController");

// GET /api/laporan - Semua laporan dengan filter
router.get("/", LaporanController.getAll);

// GET /api/laporan/options/status - Dropdown status
router.get("/options/status", LaporanController.getStatusOptions);

// GET /api/laporan/options/kategori - Dropdown kategori
router.get("/options/kategori", LaporanController.getKategoriOptions);

// GET /api/laporan/:id - Detail laporan
router.get("/:id", LaporanController.getById);

module.exports = router;
```

**Penting:** Order routing matters!
- `/options/status` harus sebelum `/:id`
- Jika urutan terbalik, `options/status` akan dianggap sebagai ID

---

## ⚛️ Frontend - React Component

### File: `client/src/pages/ManajemenLaporan.js`

#### Bagian 1: State Management
```javascript
const [laporan, setLaporan] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);

const [filters, setFilters] = useState({
    search: "",
    status: "semua",
    kategori: "semua"
});

const [statusOptions, setStatusOptions] = useState([]);
const [kategoriOptions, setKategoriOptions] = useState([]);
```

**Penjelasan:**
- `laporan` - Menyimpan data dari API
- `loading` - Flag untuk show loading state
- `error` - Menyimpan error message jika ada
- `filters` - Current filter values (UI state)
- `statusOptions` & `kategoriOptions` - Untuk dropdown

#### Bagian 2: Fetch Data
```javascript
const fetchLaporan = async () => {
    try {
        setLoading(true);
        setError(null);

        // Build query string
        const params = new URLSearchParams();
        if (filters.search) params.append("search", filters.search);
        if (filters.status) params.append("status", filters.status);
        if (filters.kategori) params.append("kategori", filters.kategori);

        // Fetch from API
        const response = await fetch(`http://localhost:5001/api/laporan?${params}`);

        if (!response.ok) {
            throw new Error("Gagal mengambil data laporan");
        }

        const data = await response.json();
        setLaporan(data.data || []);
    } catch (err) {
        setError(err.message);
        console.error("Error:", err);
    } finally {
        setLoading(false);
    }
};
```

**Penjelasan:**
- `async/await` - Untuk handle asynchronous fetch
- `URLSearchParams` - Build query string otomatis
- `try/catch/finally` - Error handling
- `setLoading(true)` - Show loading saat fetch
- `setLoading(false)` di finally - Selalu jalan, loading atau error

#### Bagian 3: useEffect Hooks
```javascript
// Initial load - fetch options
useEffect(() => {
    fetchOptions();
}, []); // Empty dependency = hanya jalan 1x saat mount

// Load data ketika filter berubah
useEffect(() => {
    fetchLaporan();
}, [filters]); // Jalan setiap filters berubah
```

**Penjelasan:**
- Effect pertama `[]` - Jalan hanya 1x (fetch dropdown options)
- Effect kedua `[filters]` - Jalan setiap filters berubah
- Ini cara React handle side effects (data fetching, subscriptions, etc)

#### Bagian 4: Event Handlers
```javascript
const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({
        ...prev,
        [name]: value
    }));
};

const handleResetFilter = () => {
    setFilters({
        search: "",
        status: "semua",
        kategori: "semua"
    });
};
```

**Penjelasan:**
- Destructuring `{ name, value }` dari event target
- Spread operator `...prev` untuk preserve state lain
- `[name]` - Computed property name (dynamic key)
- Reset mengatur semua filter ke nilai initial

#### Bagian 5: Render JSX
```javascript
return (
    <div className="manajemen-laporan">
        {/* Header */}
        <div className="laporan-header">
            <h1>Manajemen Laporan</h1>
        </div>

        {/* Filter Section */}
        <div className="filter-section">
            <input
                name="search"
                value={filters.search}
                onChange={handleFilterChange}
            />
            <select name="status" value={filters.status} onChange={handleFilterChange}>
                {statusOptions.map(status => (
                    <option key={status} value={status}>{status}</option>
                ))}
            </select>
        </div>

        {/* Table */}
        {loading ? (
            <p>Loading...</p>
        ) : error ? (
            <p>Error: {error}</p>
        ) : laporan.length === 0 ? (
            <p>No data</p>
        ) : (
            <table>
                <tbody>
                    {laporan.map(lap => (
                        <tr key={lap.id}>
                            <td>{lap.judul}</td>
                            <td>{lap.status}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
    </div>
);
```

**Penjelasan:**
- Conditional rendering dengan ternary operator
- `.map()` untuk render list (key={lap.id} untuk React efficiency)
- Controlled components (input value linked ke state)

---

## 🎨 Frontend - CSS Styling

### File: `client/src/styles/ManajemenLaporan.css`

#### Responsive Grid Layout
```css
.filter-container {
    display: grid;
    grid-template-columns: 1fr 1fr 1fr auto;
    gap: 15px;
    align-items: flex-end;
}

@media (max-width: 1024px) {
    .filter-container {
        grid-template-columns: 1fr 1fr;
    }
}

@media (max-width: 768px) {
    .filter-container {
        grid-template-columns: 1fr;
    }
}
```

**Penjelasan:**
- `grid` - Layout system yang powerful
- `grid-template-columns: 1fr 1fr 1fr auto` - 4 kolom, 3 equal width + auto
- `1fr` - Fractional unit (flexible space)
- `auto` - Width sesuai content
- `gap` - Spacing antar items
- Media queries untuk responsif

#### Gradient Background
```css
.laporan-header {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
}
```

**Penjelasan:**
- `linear-gradient(135deg, color1, color2)` - Gradient diagonal 135 derajat
- `0%` - Start color
- `100%` - End color
- Buat UI terlihat lebih modern

#### Hover Effects
```css
.laporan-table tbody tr:hover {
    background-color: #f9fafb;
}

.btn-primary:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(102, 126, 234, 0.3);
}
```

**Penjelasan:**
- `:hover` - Pseudo-class untuk mouse hover
- `transform: translateY(-2px)` - Geser ke atas sedikit
- `box-shadow` - Tambah shadow untuk efek float
- UX jadi lebih interaktif

---

## 🔗 Integration Flow

```
1. User buka http://localhost:3000/manajemen-laporan
   ↓
2. Component mount → useEffect[]
   ↓
3. Fetch status & kategori options → Update dropdowns
   ↓
4. User ubah filter (search/status/kategori)
   ↓
5. handleFilterChange → Update filters state
   ↓
6. useEffect[filters] triggered
   ↓
7. fetchLaporan() → Call API
   ↓
8. API: GET /api/laporan?search=X&status=Y&kategori=Z
   ↓
9. Controller: Build SQL query dengan filters
   ↓
10. Database: Execute query → Return results
    ↓
11. Controller: Send JSON response
    ↓
12. Frontend: Update laporan state
    ↓
13. Re-render → Show updated table
```

---

## 💡 Best Practices Diterapkan

### Backend
✅ Parameterized queries (prevent SQL injection)
✅ Error handling di setiap step
✅ Database indexes untuk performance
✅ RESTful API design
✅ Proper HTTP status codes
✅ Clear response format

### Frontend
✅ Component state management
✅ Async/await for clean code
✅ Error boundary & loading states
✅ Efficient re-renders (useEffect dependencies)
✅ Responsive design
✅ Accessibility (labels, semantic HTML)

### Database
✅ Proper schema design
✅ Constraints (NOT NULL, ENUM)
✅ Timestamps (created_at, updated_at)
✅ Indexes untuk WHERE clause
✅ Foreign key relationships (ready untuk expand)

---

## 🧪 Testing Checklist

- [ ] Database bisa di-query dari MySQL CLI
- [ ] API endpoints respond dengan data correct
- [ ] Filter search bekerja (case-insensitive)
- [ ] Filter status dropdown punya semua options
- [ ] Filter kategori dropdown punya semua options
- [ ] Kombinasi filter bekerja (search + status + kategori)
- [ ] Reset filter mengembalikan state ke initial
- [ ] Tabel render dengan data correct
- [ ] Badge warna sesuai status/kategori
- [ ] Loading state muncul saat fetch
- [ ] Error state muncul jika fetch fail
- [ ] Empty state muncul jika tidak ada data
- [ ] Responsive di mobile/tablet/desktop
- [ ] Performance acceptable (< 1 second load)

---

**Semoga penjelasan ini membantu pemahaman code secara keseluruhan!** 🎓
