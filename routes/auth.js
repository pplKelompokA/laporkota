const express = require("express");
const router = express.Router();
const db = require("../config/db");

// POST /api/auth/login
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: "Email dan password wajib diisi." });
  }

  try {
    const result = await db.query(
      `SELECT u.id_user, u.nama, u.email, u.password, r.nama_role
       FROM users u
       JOIN roles r ON u.id_role = r.id_role
       WHERE u.email = $1 AND u.status_akun = 'aktif'`,
      [email]
    );

    if (result.rows.length === 0) {
      return res.status(401).json({ success: false, message: "Email tidak ditemukan." });
    }

    const user = result.rows[0];

    if (user.password !== password) {
      return res.status(401).json({ success: false, message: "Password salah." });
    }

    if (user.nama_role !== "petugas") {
      return res.status(403).json({ success: false, message: "Akses ditolak. Hanya petugas yang dapat masuk." });
    }

    return res.json({
      success: true,
      message: "Login berhasil.",
      user: {
        id_user: user.id_user,
        nama: user.nama,
        email: user.email,
        role: user.nama_role,
      },
    });
  } catch (err) {
    console.error("Login error:", err);
    return res.status(500).json({ success: false, message: "Terjadi kesalahan server." });
  }
});

module.exports = router;
