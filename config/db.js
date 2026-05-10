// config/db.js
const mysql = require('mysql2/promise');
require("dotenv").config();

const db = mysql.createPool({
  host:               process.env.DB_HOST,
  port:               parseInt(process.env.DB_PORT || '3306', 10),
  user:               process.env.DB_USER,
  password:           process.env.DB_PASSWORD,
  database:           process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  timezone:           '+07:00',
  ssl: {
    rejectUnauthorized: false
  }
});

db.getConnection()
  .then((conn) => {
    console.log('Koneksi MySQL Berhasil! ✅');
    conn.release();
  })
  .catch((err) => {
    console.error('Gagal Koneksi:', err.message);
  });

module.exports = db;