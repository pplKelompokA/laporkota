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
  res.status(404).json({ message: "Not Found" });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server jalan di http://localhost:${PORT}`);
});

const dashboardRoutes = require("./routes/dashboard");
app.use("/api/dashboard", dashboardRoutes);