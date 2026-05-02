const mysql = require("mysql2/promise");
require("dotenv").config();

const db = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT || 3306,
});

// Test connection
db.getConnection()
    .then(connection => {
        console.log("MySQL Connected ✅");
        connection.release();
    })
    .catch(err => {
        console.error("Database gagal connect:", err);
    });

module.exports = db;