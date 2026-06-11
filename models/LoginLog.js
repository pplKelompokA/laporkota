// models/LoginLog.js
// Model untuk tabel login_logs — catat & ambil riwayat aktivitas login

const db = require('../config/db');

// ── Helper: generate ID log ──────────────────────────────────
// Format: LOG-[timestamp]-[4 char acak]
const generateLogId = () => {
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `LOG-${Date.now()}-${rand}`;
};

const LoginLog = {

  // ── CREATE ────────────────────────────────────────────────

  /**
   * Catat satu percobaan login (berhasil maupun gagal).
   * Dipanggil dari authController setiap kali endpoint /login diakses.
   *
   * @param {{
   *   id_user?:      string|null,
   *   email:         string,
   *   status:        'berhasil'|'gagal',
   *   alasan_gagal?: string|null,
   *   ip_address?:   string|null,
   *   user_agent?:   string|null,
   * }} data
   */
  create: async ({
    id_user      = null,
    email,
    status,
    alasan_gagal = null,
    ip_address   = null,
    user_agent   = null,
  }) => {
    const id_log = generateLogId();
    await db.query(
      `INSERT INTO login_logs
         (id_log, id_user, email, status, alasan_gagal, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [id_log, id_user, email, status, alasan_gagal, ip_address, user_agent]
    );
    return id_log;
  },

  // ── READ ──────────────────────────────────────────────────

  /**
   * Ambil log dengan filter + pagination.
   *
   * @param {{
   *   status?:    'berhasil'|'gagal',
   *   id_user?:   string,
   *   email?:     string,      — partial search
   *   date_from?: string,      — 'YYYY-MM-DD'
   *   date_to?:   string,      — 'YYYY-MM-DD'
   *   page?:      number,
   *   limit?:     number,
   * }} filters
   * @returns {{ data: Array, total: number, page: number, totalPages: number }}
   */
  getAll: async (filters = {}) => {
    const {
      status, id_user, email,
      date_from, date_to,
      page  = 1,
      limit = 20,
    } = filters;

    // ── Base query dengan JOIN ke users ──────────────────
    let where  = 'WHERE 1=1';
    const params = [];

    if (status) {
      where += ' AND l.status = ?';
      params.push(status);
    }
    if (id_user) {
      where += ' AND l.id_user = ?';
      params.push(id_user);
    }
    if (email) {
      where += ' AND l.email LIKE ?';
      params.push(`%${email}%`);
    }
    if (date_from) {
      where += ' AND DATE(l.created_at) >= ?';
      params.push(date_from);
    }
    if (date_to) {
      where += ' AND DATE(l.created_at) <= ?';
      params.push(date_to);
    }

    const baseSQL = `
      FROM   login_logs l
      LEFT JOIN users u ON l.id_user = u.id_user
      LEFT JOIN roles r ON u.id_role = r.id_role
      ${where}
    `;

    // ── Count total rows (untuk pagination) ─────────────
    const [[{ total }]] = await db.query(
      `SELECT COUNT(*) AS total ${baseSQL}`,
      params
    );

    // ── Ambil data halaman ini ───────────────────────────
    const offset     = (Number(page) - 1) * Number(limit);
    const totalPages = Math.ceil(total / limit);

    const [rows] = await db.query(
      `SELECT
         l.id_log,
         l.email,
         l.status,
         l.alasan_gagal,
         l.ip_address,
         l.user_agent,
         l.created_at,
         l.id_user,
         u.nama        AS nama_user,
         r.nama_role   AS role_user
       ${baseSQL}
       ORDER BY l.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, Number(limit), offset]
    );

    return {
      data:       rows,
      total:      Number(total),
      page:       Number(page),
      totalPages,
    };
  },

  // ── STATS ─────────────────────────────────────────────────

  /**
   * Ambil statistik ringkasan untuk ditampilkan di header halaman log.
   *
   * @returns {{
   *   totalHariIni:   number,
   *   berhasilHariIni:number,
   *   gagalHariIni:   number,
   *   total7Hari:     number,
   *   gagal7Hari:     number,
   *   topEmailGagal:  Array<{ email, count }>
   * }}
   */
  getStats: async () => {
    const [[hari]] = await db.query(`
      SELECT
        COUNT(*)                                          AS total,
        SUM(status = 'berhasil')                          AS berhasil,
        SUM(status = 'gagal')                             AS gagal
      FROM login_logs
      WHERE DATE(created_at) = CURDATE()
    `);

    const [[tujuhHari]] = await db.query(`
      SELECT
        COUNT(*)                 AS total,
        SUM(status = 'gagal')    AS gagal
      FROM login_logs
      WHERE created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
    `);

    // Email yang paling sering gagal login (potensi brute-force)
    const [topGagal] = await db.query(`
      SELECT email, COUNT(*) AS count
      FROM   login_logs
      WHERE  status = 'gagal'
        AND  created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
      GROUP  BY email
      ORDER  BY count DESC
      LIMIT  5
    `);

    return {
      totalHariIni:    Number(hari.total),
      berhasilHariIni: Number(hari.berhasil),
      gagalHariIni:    Number(hari.gagal),
      total7Hari:      Number(tujuhHari.total),
      gagal7Hari:      Number(tujuhHari.gagal),
      topEmailGagal:   topGagal,
    };
  },
};

module.exports = LoginLog;