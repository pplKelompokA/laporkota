const express = require("express");
const path = require("path");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve Static Files
app.use("/uploads", express.static(path.join(__dirname, "public/uploads")));
app.use(express.static(path.join(__dirname, "client/build")));

// Routes
const laporanRoutes = require("./routes/laporan");
const authRoutes = require("./routes/auth");

app.use("/api/laporan", laporanRoutes);
app.use("/api/reports", laporanRoutes); // Mendukung path /api/reports sesuai user story
app.use("/api/auth", authRoutes);

// Fallback to React App
app.use((req, res) => {
    res.sendFile(path.join(__dirname, "client/build", "index.html"));
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});