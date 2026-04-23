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
const dashboardRoutes = require("./routes/dashboard");

app.use("/api/laporan", laporanRoutes);
app.use("/api/kategori", kategoriRoutes);
app.use("/api/dashboard", dashboardRoutes);

// Health Check
app.get("/api/health", (req, res) => {
    res.json({ status: "Server is running", timestamp: new Date() });
});

<<<<<<< HEAD
app.use((req, res) => {
  res.status(404).json({ message: "Not Found" });
=======
// Socket.io for real-time updates
io.on("connection", (socket) => {
    console.log("🔗 New client connected:", socket.id);

    // Subscribe to dashboard updates
    socket.on("subscribe:dashboard", () => {
        socket.join("dashboard");
        console.log(`📊 Client ${socket.id} subscribed to dashboard`);
    });

    // Subscribe to specific report
    socket.on("subscribe:report", (reportId) => {
        socket.join(`report:${reportId}`);
        console.log(`📄 Client ${socket.id} subscribed to report ${reportId}`);
    });

    socket.on("disconnect", () => {
        console.log("❌ Client disconnected:", socket.id);
    });
});

// Make io available to routes
app.set("io", io);

// Error Handling Middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(err.status || 500).json({
        message: err.message || "Internal Server Error",
        error: process.env.NODE_ENV === "development" ? err : {}
    });
>>>>>>> 035fc99 (PROJ-77 Sebagai admin, saya ingin melihat dashboard statistik sehingga dapat melakukan monitoring.)
});

const PORT = process.env.PORT || 5000;

<<<<<<< HEAD
app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});

const dashboardRoutes = require("./routes/dashboard");
app.use("/api/dashboard", dashboardRoutes);
=======
server.listen(PORT, () => {
    console.log(`🚀 Server berjalan di http://localhost:${PORT}`);
    console.log(`🔌 WebSocket ready`);
    console.log(`Environment: ${process.env.NODE_ENV}`);
});
>>>>>>> 035fc99 (PROJ-77 Sebagai admin, saya ingin melihat dashboard statistik sehingga dapat melakukan monitoring.)
