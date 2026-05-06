// config/database.js
const mysql = require('mysql2/promise');
require("dotenv").config();

const pool = mysql.createPool({
  host:               process.env.DB_HOST,
  port:               parseInt(process.env.DB_PORT || '26388', 10), 
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  database:           process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  timezone:           '+07:00',
  // Aiven MySQL mewajibkan koneksi SSL
  ssl: {
    rejectUnauthorized: false
  }
});

pool.getConnection()
  .then((conn) => {
    console.log('Koneksi MySQL Berhasil!');
    conn.release();
  })
  .catch((err) => {
    console.error('Gagal Koneksi:', err.message);
    process.exit(1);
  });

module.exports = pool;