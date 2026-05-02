const mysql = require('mysql2');
require("dotenv").config();

// Membuat pool koneksi MySQL
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT) || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Gunakan .promise() agar bisa menggunakan async/await di controller
const db = pool.promise();

// Cek koneksi saat server pertama kali menyala
pool.getConnection((err, connection) => {
    if (err) {
        console.error("Database MySQL gagal connect:", err.message);
    } else {
        console.log("MySQL Connected!");
        connection.release();
    }
});

module.exports = db;