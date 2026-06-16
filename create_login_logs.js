const db = require('./config/db');

const sql = `
CREATE TABLE IF NOT EXISTS login_logs (
  id_log VARCHAR(50) PRIMARY KEY,
  id_user VARCHAR(50) NULL,
  email VARCHAR(100) NOT NULL,
  status ENUM('berhasil', 'gagal') NOT NULL,
  alasan_gagal TEXT NULL,
  ip_address VARCHAR(45) NULL,
  user_agent TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
`;

db.query(sql).then(() => {
  console.log('Table login_logs created successfully.');
  process.exit(0);
}).catch(e => {
  console.error(e);
  process.exit(1);
});
