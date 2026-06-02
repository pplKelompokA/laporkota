const mysql = require("mysql2/promise");

const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "laporkota",
  port: 3306
});

module.exports = db;