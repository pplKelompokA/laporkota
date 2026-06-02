const mysql = require("mysql2");
require("dotenv").config();

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "laporkota",
  port: 3306
});

db.connect((err) => {
    if (err) {
        console.error("Database gagal connect:", err);
    } else {
        console.log("MySQL Connected ✅");
    }
});

module.exports = db;