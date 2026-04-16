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
app.use("/api/laporan", laporanRoutes);

// Serve React
app.use(express.static(path.join(__dirname, "client/build")));

app.use((req, res) => {
    res.sendFile(path.join(__dirname, "client/build", "index.html"), (err) => {
        if (err) {
            res.status(500).send("Server Backend jalan, tapi folder build React belum ada. Jika sedang development, pastikan membuka port 3000 (Vite/React Server) bukan port 5000.");
        }
    });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});