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
const statistikRoutes = require("./routes/statistikRoutes");
const exportRoutes = require("./routes/exportRoutes");
const authRoutes = require("./routes/auth");
const authAdminRoutes = require("./routes/authRoutes");

// API Routes
app.use("/api/auth", authRoutes);
app.use("/api/auth-admin", authAdminRoutes);
app.use("/laporan", laporanRoutes);
app.use("/api/laporan", laporanRoutes);
app.use("/kategori", kategoriRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/dashboard", dashboardRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/petugas", petugasRoutes);
app.use("/api/petugas", petugasRoutes);
app.use("/api/assign", assignRoutes);
app.use("/api/laporan-admin", laporanAdminRoutes);
app.use("/api/export", exportRoutes);
app.use("/api/statistik", statistikRoutes);
app.use("/statistik", statistikRoutes);

// Health Check
app.get("/api/health", (req, res) => {
    res.json({ status: "Server is running", timestamp: new Date() });
});

// Static serving of uploads
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));
app.use("/public", express.static(path.join(__dirname, "public")));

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

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: "Not Found" });
});

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        message: err.message || "Internal Server Error",
        error: process.env.NODE_ENV === "development" ? err : {}
    });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    console.log(`🔌 WebSocket ready`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
});
