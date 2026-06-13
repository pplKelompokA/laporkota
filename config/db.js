const mysql = require("mysql2/promise");
require("dotenv").config();

// Konfigurasi koneksi sesuai permintaan user
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'laporkota',
    port: parseInt(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

// Buat koneksi pool di awal agar export selalu tersedia
const pool = mysql.createPool(dbConfig);

const bcrypt = require("bcryptjs");

async function initializeDatabase() {
    try {
        const connection = await pool.getConnection();
        console.log("MySQL Connected ✅");
        
        // 1. Cek apakah ada struktur tabel lama (tidak punya kolom no_hp pada tabel users)
        let needsReset = false;
        try {
            await connection.query("SELECT no_hp FROM users LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                console.log("⚠️ Struktur tabel 'users' lama terdeteksi (tidak ada kolom 'no_hp'). Melakukan reset database...");
                needsReset = true;
            } else if (err.code === 'ER_NO_SUCH_TABLE' || err.errno === 1146) {
                // Tabel belum ada, tidak masalah
            } else {
                throw err;
            }
        }

        if (needsReset) {
            await connection.query("SET FOREIGN_KEY_CHECKS = 0");
            const tablesToDrop = [
                "laporan_komentar", "bookmark_laporan", "dukungan_laporan",
                "penugasan", "foto_laporan", "komentar", "notifikasi", "notifications",
                "verifikasi_laporan", "dukungan_laporan", "status_history", "export_log",
                "laporan", "kategori", "users", "roles"
            ];
            for (const table of tablesToDrop) {
                await connection.query(`DROP TABLE IF EXISTS ${table}`);
            }
            await connection.query("SET FOREIGN_KEY_CHECKS = 1");
            console.log("Tabel lama berhasil di-drop. Membuat ulang dengan struktur yang benar...");
        }

        // 2. Buat tabel roles
        await connection.query(`
            CREATE TABLE IF NOT EXISTS roles (
                id_role VARCHAR(50) PRIMARY KEY,
                nama_role VARCHAR(50) NOT NULL UNIQUE
            )
        `);

        // 3. Buat tabel users
        await connection.query(`
            CREATE TABLE IF NOT EXISTS users (
                id_user VARCHAR(50) PRIMARY KEY,
                id_role VARCHAR(50) DEFAULT 'ROLE-01',
                nama VARCHAR(100) NOT NULL,
                email VARCHAR(100) NULL,
                password VARCHAR(255) NOT NULL,
                no_hp VARCHAR(20) NULL UNIQUE,
                alamat VARCHAR(255) NULL,
                status_akun VARCHAR(20) DEFAULT 'aktif',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (id_role) REFERENCES roles(id_role) ON DELETE SET NULL
            )
        `);

        // 4. Buat tabel kategori
        await connection.query(`
            CREATE TABLE IF NOT EXISTS kategori (
                id_kategori VARCHAR(50) PRIMARY KEY,
                nama_kategori VARCHAR(100) NOT NULL UNIQUE,
                deskripsi_kategori VARCHAR(255) NULL,
                status_kategori VARCHAR(20) DEFAULT 'aktif',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);

        // Buat tabel petugas
        await connection.query(`
            CREATE TABLE IF NOT EXISTS petugas (
                id_petugas INT AUTO_INCREMENT PRIMARY KEY,
                nama VARCHAR(100) NOT NULL,
                no_hp VARCHAR(20) NULL,
                email VARCHAR(100) NOT NULL UNIQUE,
                bidang VARCHAR(100) NULL,
                status VARCHAR(20) DEFAULT 'aktif',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `);
        // 5. Buat tabel laporan
        await connection.query(`
            CREATE TABLE IF NOT EXISTS laporan (
                id_laporan VARCHAR(50) PRIMARY KEY,
                id INT AUTO_INCREMENT UNIQUE KEY,
                id_user VARCHAR(50),
                user_id VARCHAR(50) NULL,
                id_kategori VARCHAR(50),
                id_petugas INT NULL,
                judul_laporan VARCHAR(150) NOT NULL,
                judul VARCHAR(255) NULL,
                deskripsi TEXT NULL,
                lokasi_alamat VARCHAR(255) NOT NULL,
                latitude DECIMAL(10,7),
                longitude DECIMAL(10,7),
                status_laporan VARCHAR(20) DEFAULT 'menunggu',
                status VARCHAR(50) DEFAULT 'menunggu',
                alasan_pembatalan VARCHAR(255) DEFAULT NULL,
                tanggal_laporan TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                tanggal_verifikasi TIMESTAMP NULL,
                tanggal_selesai TIMESTAMP NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE SET NULL,
                FOREIGN KEY (id_kategori) REFERENCES kategori(id_kategori) ON DELETE SET NULL,
                FOREIGN KEY (id_petugas) REFERENCES petugas(id_petugas) ON DELETE SET NULL
            )
        `);

        // Migration to ensure the new columns exist on kategori table
        // Check "deskripsi" column in kategori
        try {
            await connection.query("SELECT deskripsi FROM kategori LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE kategori ADD COLUMN deskripsi VARCHAR(255) NULL");
                await connection.query("UPDATE kategori SET deskripsi = deskripsi_kategori");
            } else {
                throw err;
            }
        }

        // Check "status" column in kategori
        try {
            await connection.query("SELECT status FROM kategori LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE kategori ADD COLUMN status VARCHAR(20) DEFAULT 'aktif'");
                await connection.query("UPDATE kategori SET status = CASE WHEN status_kategori = 'tidak_aktif' THEN 'nonaktif' ELSE status_kategori END");
            } else {
                throw err;
            }
        }

        // Check "icon" column in kategori
        try {
            await connection.query("SELECT icon FROM kategori LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE kategori ADD COLUMN icon VARCHAR(50) DEFAULT '📋'");
            } else {
                throw err;
            }
        }

        // Migration to ensure the new columns exist on existing databases
        // Check "id_petugas" column
        try {
            await connection.query("SELECT id_petugas FROM laporan LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE laporan ADD COLUMN id_petugas INT NULL");
                try {
                    await connection.query("ALTER TABLE laporan ADD CONSTRAINT fk_laporan_petugas FOREIGN KEY (id_petugas) REFERENCES petugas(id_petugas) ON DELETE SET NULL");
                } catch (fkErr) {
                    console.log("Constraint fk_laporan_petugas already exists.");
                }
            } else {
                throw err;
            }
        }
        // Check "id" column
        try {
            await connection.query("SELECT id FROM laporan LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE laporan ADD COLUMN id INT AUTO_INCREMENT UNIQUE KEY");
            } else {
                throw err;
            }
        }
        
        // Check "user_id" column
        try {
            await connection.query("SELECT user_id FROM laporan LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE laporan ADD COLUMN user_id VARCHAR(50) NULL");
                await connection.query("UPDATE laporan SET user_id = id_user");
            } else {
                throw err;
            }
        }

        // Check "judul" column
        try {
            await connection.query("SELECT judul FROM laporan LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE laporan ADD COLUMN judul VARCHAR(255) NULL");
                await connection.query("UPDATE laporan SET judul = judul_laporan");
            } else {
                throw err;
            }
        }

        // Check "deskripsi" column
        try {
            await connection.query("SELECT deskripsi FROM laporan LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE laporan ADD COLUMN deskripsi TEXT NULL");
                await connection.query("UPDATE laporan SET deskripsi = judul_laporan");
            } else {
                throw err;
            }
        }

        // Check "status" column
        try {
            await connection.query("SELECT status FROM laporan LIMIT 1");
        } catch (err) {
            if (err.code === 'ER_BAD_FIELD_ERROR' || err.errno === 1054) {
                await connection.query("ALTER TABLE laporan ADD COLUMN status VARCHAR(50) DEFAULT 'menunggu'");
                await connection.query("UPDATE laporan SET status = status_laporan");
            } else {
                throw err;
            }
        }

        // 6. Buat tabel penugasan
        await connection.query(`
            CREATE TABLE IF NOT EXISTS penugasan (
                id_penugasan VARCHAR(50) PRIMARY KEY,
                id_laporan VARCHAR(50),
                id_user VARCHAR(50),
                tanggal_claim TIMESTAMP NULL,
                status_penugasan VARCHAR(20) DEFAULT 'in_progress',
                catatan_petugas VARCHAR(255) NULL,
                FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE SET NULL
            )
        `);

        // 7. Buat tabel foto_laporan
        await connection.query(`
            CREATE TABLE IF NOT EXISTS foto_laporan (
                id_foto VARCHAR(50) PRIMARY KEY,
                id_laporan VARCHAR(50),
                id_user VARCHAR(50),
                file_path VARCHAR(255) NOT NULL,
                jenis_foto VARCHAR(50) NOT NULL,
                uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE SET NULL
            )
        `);

        // 8. Buat tabel komentar
        await connection.query(`
            CREATE TABLE IF NOT EXISTS komentar (
                id_komentar VARCHAR(50) PRIMARY KEY,
                id_laporan VARCHAR(50),
                id_user VARCHAR(50),
                isi_komentar VARCHAR(255) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE SET NULL
            )
        `);

        const [komentarColumns] = await connection.query("SHOW COLUMNS FROM komentar");
        const komentarColumnNames = new Set(komentarColumns.map((column) => column.Field));
        if (!komentarColumnNames.has("parent_id")) {
            await connection.query("ALTER TABLE komentar ADD COLUMN parent_id VARCHAR(50) NULL AFTER id_user");
            await connection.query(
                "ALTER TABLE komentar ADD CONSTRAINT fk_komentar_parent FOREIGN KEY (parent_id) REFERENCES komentar(id_komentar) ON DELETE CASCADE"
            );
        }

        await connection.query(`
            CREATE TABLE IF NOT EXISTS dukungan_laporan (
                id_laporan VARCHAR(50) NOT NULL,
                id_user VARCHAR(50) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id_laporan, id_user),
                FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
            )
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS bookmark_laporan (
                id_laporan VARCHAR(50) NOT NULL,
                id_user VARCHAR(50) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                PRIMARY KEY (id_laporan, id_user),
                FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
            )
        `);

        await connection.query(`
            CREATE TABLE IF NOT EXISTS laporan_komentar (
                id_laporan_komentar VARCHAR(50) PRIMARY KEY,
                id_komentar VARCHAR(50) NOT NULL,
                id_user VARCHAR(50) NOT NULL,
                alasan VARCHAR(100) NOT NULL,
                detail VARCHAR(255) NULL,
                status VARCHAR(20) DEFAULT 'menunggu',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                UNIQUE KEY uniq_laporan_komentar_user (id_komentar, id_user),
                FOREIGN KEY (id_komentar) REFERENCES komentar(id_komentar) ON DELETE CASCADE,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE
            )
        `);

        // 9. Buat tabel notifikasi
        await connection.query(`
            CREATE TABLE IF NOT EXISTS notifikasi (
                id_notifikasi VARCHAR(50) PRIMARY KEY,
                id_user VARCHAR(50),
                id_laporan VARCHAR(50),
                judul_notifikasi VARCHAR(150) NOT NULL,
                pesan VARCHAR(255) NOT NULL,
                jenis_notifikasi VARCHAR(50) NULL,
                status_baca VARCHAR(20) DEFAULT 'belum',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE,
                FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE SET NULL
            )
        `);

        // 10. Buat tabel notifications
        await connection.query(`
            CREATE TABLE IF NOT EXISTS notifications (
                id_notifikasi VARCHAR(50) PRIMARY KEY,
                id_user VARCHAR(50) NOT NULL,
                id_laporan VARCHAR(50) NULL,
                judul_notifikasi VARCHAR(100) NOT NULL,
                pesan VARCHAR(255) NOT NULL,
                jenis_notifikasi VARCHAR(50) DEFAULT 'laporan_baru',
                status_baca BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE CASCADE,
                FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE SET NULL
            )
        `);

        // 11. Buat tabel status_history
        await connection.query(`
            CREATE TABLE IF NOT EXISTS status_history (
                id_history VARCHAR(50) PRIMARY KEY,
                id_laporan VARCHAR(50),
                id_user VARCHAR(50),
                status VARCHAR(20) NOT NULL,
                keterangan VARCHAR(255) NULL,
                changed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (id_laporan) REFERENCES laporan(id_laporan) ON DELETE CASCADE,
                FOREIGN KEY (id_user) REFERENCES users(id_user) ON DELETE SET NULL
            )
        `);

        console.log("Semua tabel siap ✅");

        // 12. Seed default data jika tabel masih kosong
        // Seed Roles
        await connection.query(`
            INSERT IGNORE INTO roles (id_role, nama_role) VALUES
            ('ROLE-01', 'masyarakat'),
            ('ROLE-02', 'petugas'),
            ('ROLE-03', 'admin')
        `);

        // Seed Kategori
        await connection.query(`
            INSERT IGNORE INTO kategori (id_kategori, nama_kategori, deskripsi_kategori) VALUES
            ('KAT_INFRA', 'Infrastruktur', 'Laporan mengenai jalan rusak, jembatan, dan infrastruktur publik'),
            ('KAT_KEBERSIHAN', 'Kebersihan', 'Laporan mengenai sampah menumpuk, area kotor, dan kebersihan lingkungan'),
            ('KAT_KEAMANAN', 'Keamanan', 'Laporan mengenai kejahatan, keamanan publik, dan insiden keamanan'),
            ('KAT_BENCANA', 'Bencana', 'Laporan mengenai banjir, gempa, dan bencana alam lainnya'),
            ('KAT_FASILITAS', 'Fasilitas Umum', 'Laporan mengenai lampu jalan mati, water fountain rusak, dan fasilitas publik lainnya')
        `);

        // Seed Users
        const [existingUsers] = await connection.query("SELECT COUNT(*) AS count FROM users");
        if (existingUsers[0].count === 0) {
            const adminPass = await bcrypt.hash("admin123", 10);
            const petugasPass = await bcrypt.hash("petugas123", 10);
            const userPass = await bcrypt.hash("user123", 10);

            await connection.query(`
                INSERT INTO users (id_user, id_role, nama, email, password, no_hp, alamat, status_akun) VALUES
                ('USR-ADMIN-001', 'ROLE-03', 'Admin LaporKota', 'admin@laporkota.com', ?, '081234567890', 'Kantor Pemerintah', 'aktif'),
                ('USR-PETUGAS-001', 'ROLE-02', 'Petugas Lapangan', 'petugas@laporkota.com', ?, '081222222222', 'Dinas Kebersihan', 'aktif'),
                ('USR-USER-001', 'ROLE-01', 'Budi Santoso', 'budi@example.com', ?, '08987654321', 'Jakarta Selatan', 'aktif'),
                ('USR-USER-002', 'ROLE-01', 'Siti Nurhaliza', 'siti@example.com', ?, '08555666777', 'Jakarta Timur', 'aktif')
            `, [adminPass, petugasPass, userPass, userPass]);

            console.log("Dummy data users berhasil di-seed ✅");
        }

        // Seed Laporan
        const [existingLaporan] = await connection.query("SELECT COUNT(*) AS count FROM laporan");
        if (existingLaporan[0].count === 0) {
            await connection.query(`
                INSERT INTO laporan (id_laporan, id_user, id_kategori, judul_laporan, lokasi_alamat, latitude, longitude, status_laporan) VALUES 
                ('LPR_001', 'USR-USER-001', 'KAT_INFRA', 'Jalan rusak parah di depan sekolah', 'Jl. Pendidikan No. 10', -6.2088, 106.8456, 'diproses'),
                ('LPR_002', 'USR-USER-002', 'KAT_KEBERSIHAN', 'Sampah menumpuk di area terminal bus', 'Terminal Bus Pusat', -6.1875, 106.8320, 'menunggu'),
                ('LPR_003', 'USR-USER-001', 'KAT_FASILITAS', 'Lampu jalan mati di Jl. Imam Bonjol', 'Jl. Imam Bonjol', -6.1957, 106.8291, 'selesai')
            `);

            console.log("Dummy data laporan berhasil di-seed ✅");
        }

        connection.release();
    } catch (err) {
        console.error("❌ Database gagal connect/inisialisasi:");
        console.error(err);

        // Jika database belum ada, kita coba buat
        if (err.code === 'ER_BAD_DB_ERROR') {
            try {
                console.log(`Mencoba membuat database '${dbConfig.database}'...`);
                const tempConn = await mysql.createConnection({
                    host: dbConfig.host,
                    user: dbConfig.user,
                    password: dbConfig.password,
                    port: dbConfig.port
                });
                await tempConn.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
                await tempConn.end();
                console.log(`Database '${dbConfig.database}' berhasil dibuat ✅`);
                return initializeDatabase(); // Inisialisasi ulang
            } catch (createErr) {
                console.error("Gagal membuat database otomatis:", createErr.message);
            }
        }
        
        console.warn("⚠️  Server tetap berjalan, tetapi fitur database mungkin tidak berfungsi.");
    }
}

// Jalankan inisialisasi secara async
initializeDatabase();

module.exports = {
    query: (sql, params) => pool.query(sql, params),
    execute: (sql, params) => pool.execute(sql, params),
    getConnection: () => pool.getConnection(),
    getPool: () => pool
};
