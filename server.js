const express = require("express");
const cors = require("cors");
const path = require("path");
const http = require("http");
const socketIO = require("socket.io");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
    cors: {
        origin: "*",
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database Connection
const db = require("./config/db");

// Routes
const laporanRoutes = require("./routes/laporan");
const kategoriRoutes = require("./routes/kategori");
const dashboardRoutes = require("./routes/dashboardRoutes");
const petugasRoutes = require("./routes/petugasRoutes");
const assignRoutes = require("./routes/assignRoutes");
const laporanAdminRoutes = require("./routes/laporan-admin");
const exportRoutes = require("./routes/exportRoutes");

// API Routes
app.use("/laporan", laporanRoutes);
app.use("/api/laporan", laporanRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/petugas", petugasRoutes);
app.use("/api/petugas", petugasRoutes);
app.use("/api/assign", assignRoutes);
app.use("/api/laporan-admin", laporanAdminRoutes);
app.use("/api/export", exportRoutes);

// Health Check
app.get("/api/health", (req, res) => {
    res.json({ status: "Server is running", timestamp: new Date() });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: "Not Found" });
});

// Socket.io for real-time updates
io.on("connection", (socket) => {
    console.log("🔗 New client connected:", socket.id);

    socket.on("subscribe:dashboard", () => {
        socket.join("dashboard");
        console.log(`📊 Client ${socket.id} subscribed to dashboard`);
    });

    socket.on("subscribe:report", (reportId) => {
        socket.join(`report:${reportId}`);
        console.log(`📄 Client ${socket.id} subscribed to report ${reportId}`);
    });

    socket.on("disconnect", () => {
        console.log("❌ Client disconnected:", socket.id);
    });
});

app.set("io", io);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        message: err.message || "Internal Server Error",
        error: process.env.NODE_ENV === "development" ? err : {}
    });
});

const PORT = process.env.PORT || 5000;

// ===== API KATEGORI =====

// GET semua kategori + hitung jumlah laporan dari tabel laporan
app.get("/api/kategori", (req, res) => {
  const sql = `
    SELECT 
      k.id, k.nama, k.deskripsi, k.icon, k.status, k.created_at,
      COUNT(l.id) AS jumlah_laporan
    FROM kategori k
    LEFT JOIN laporan l ON l.kategori = k.nama
    GROUP BY k.id
    ORDER BY k.created_at ASC
  `;
  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// POST tambah kategori baru
app.post("/api/kategori", (req, res) => {
  const { nama, deskripsi, icon } = req.body;
  if (!nama) return res.status(400).json({ error: "Nama wajib diisi" });
  db.query(
    "INSERT INTO kategori (nama, deskripsi, icon) VALUES (?, ?, ?)",
    [nama, deskripsi || "", icon || "📋"],
    (err, result) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ id: result.insertId, message: "Berhasil ditambahkan" });
    }
  );
});

// PUT edit kategori
app.put("/api/kategori/:id", (req, res) => {
  const { nama, deskripsi, icon } = req.body;
  db.query(
    "UPDATE kategori SET nama=?, deskripsi=?, icon=? WHERE id=?",
    [nama, deskripsi, icon, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Berhasil diperbarui" });
    }
  );
});

// PATCH ubah status
app.patch("/api/kategori/:id/status", (req, res) => {
  const { status } = req.body;
  db.query(
    "UPDATE kategori SET status=? WHERE id=?",
    [status, req.params.id],
    (err) => {
      if (err) return res.status(500).json({ error: err.message });
      res.json({ message: "Status diperbarui" });
    }
  );
});

server.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    console.log(`🔌 WebSocket ready`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
});
