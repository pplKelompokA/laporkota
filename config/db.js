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

let db;

async function initializeDatabase() {
    try {
        // Buat koneksi pool
        db = mysql.createPool(dbConfig);
        
        // Test koneksi
        const connection = await db.getConnection();
        console.log("MySQL Connected ✅");
        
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
        
        connection.release();
    } catch (err) {
        console.error("Database gagal connect/inisialisasi:", err.message);
        // Jika database belum ada, kita coba buat (opsional tapi bagus untuk UX)
        if (err.code === 'ER_BAD_DB_ERROR') {
            console.log("Mencoba membuat database...");
            const tempConn = await mysql.createConnection({
                host: dbConfig.host,
                user: dbConfig.user,
                password: dbConfig.password
            });
            await tempConn.query(`CREATE DATABASE IF NOT EXISTS ${dbConfig.database}`);
            await tempConn.end();
            return initializeDatabase(); // Rekursi sekali untuk inisialisasi ulang
        }
    }
}

initializeDatabase();

module.exports = {
    query: (sql, params) => db.query(sql, params),
    execute: (sql, params) => db.execute(sql, params),
    getPool: () => db
};