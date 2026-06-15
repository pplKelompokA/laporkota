const express = require("express");
const path = require("path");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:3000", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Files
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));

// Inisialisasi DB & tabel
require("./config/db");

// Routes
app.use("/api/auth",      require("./routes/auth"));
app.use("/api/laporan",   require("./routes/laporan"));
app.use("/api/reports",   require("./routes/laporan"));
app.use("/api/kategori",  require("./routes/kategori"));
app.use("/api/petugas",   require("./routes/petugas"));
app.use("/api/notifikasi",require("./routes/notifikasi"));

// Fallback ke React build (production)
app.use(express.static(path.join(__dirname, "client/build")));
app.use((req, res) => {
    res.sendFile(path.join(__dirname, "client/build", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});