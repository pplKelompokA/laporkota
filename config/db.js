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

async function initializeDatabase() {
    try {
        // Test koneksi
        const connection = await pool.getConnection();
        console.log("MySQL Connected ✅");
        
        // Buat tabel users jika belum ada
        const createUsersTableQuery = `
            CREATE TABLE IF NOT EXISTS users (
                id INT AUTO_INCREMENT PRIMARY KEY,
                nama_lengkap VARCHAR(100) NOT NULL,
                nomor_whatsapp VARCHAR(20) NOT NULL UNIQUE,
                password VARCHAR(255) NOT NULL,
                role ENUM('warga','admin','petugas') DEFAULT 'warga',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await connection.query(createUsersTableQuery);
        console.log("Tabel 'users' siap ✅");

        // Buat tabel laporan jika belum ada
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS laporan (
                id_laporan VARCHAR(100) PRIMARY KEY,
                nama_pelapor VARCHAR(100),
                kategori VARCHAR(100),
                deskripsi TEXT,
                no_whatsapp VARCHAR(20),
                latitude DECIMAL(10,8),
                longitude DECIMAL(11,8),
                foto VARCHAR(255),
                status VARCHAR(50) DEFAULT 'menunggu',
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `;
        await connection.query(createTableQuery);
        console.log("Tabel 'laporan' siap ✅");

        // Tambahkan kolom 'alasan_pembatalan' secara dinamis jika belum ada
        try {
            await connection.query("ALTER TABLE laporan ADD COLUMN alasan_pembatalan VARCHAR(255) DEFAULT NULL");
            console.log("Kolom 'alasan_pembatalan' berhasil ditambahkan ke tabel 'laporan' ✅");
        } catch (alterErr) {
            // Abaikan error jika kolom sudah ada (ER_DUP_FIELDNAME)
            if (alterErr.code !== 'ER_DUP_FIELDNAME') {
                console.error("Gagal memeriksa/menambahkan kolom 'alasan_pembatalan':", alterErr.message);
            }
        }
        
        connection.release();
    } catch (err) {
        console.error("❌ Database gagal connect/inisialisasi:");
        console.error(err); // Tampilkan error asli sesuai permintaan user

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
    getPool: () => pool
};