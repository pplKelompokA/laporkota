import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import laporanRoutes from "./routes/laporan.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api", laporanRoutes);

app.listen(3000, () => {
  console.log("Server jalan di http://localhost:5000");
});