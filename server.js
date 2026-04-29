const express = require("express");
const path = require("path");
const cors = require("cors");
require("dotenv").config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
const laporanRoutes = require("./routes/laporan");
const authRoutes = require("./routes/auth");
const petugasRoutes = require("./routes/petugas");
app.use("/api/laporan", laporanRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/petugas", petugasRoutes);

// Serve React
app.use(express.static(path.join(__dirname, "client/build")));

app.use((req, res) => {
    res.sendFile(path.join(__dirname, "client/build", "index.html"));
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});