const { Pool } = require("pg");
require("dotenv").config();

const db = new Pool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    port: parseInt(process.env.DB_PORT) || 5432,
});

db.connect((err, client, release) => {
    if (err) {
        console.error("Database gagal connect:", err.stack);
    } else {
        console.log("PostgreSQL Connected ✅");
        release();
    }
});


module.exports = db;