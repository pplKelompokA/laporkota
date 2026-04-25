import express from "express";
import { createReport, getPublicReports } from "../controllers/ReportController.js";

const router = express.Router();

// Endpoint POST untuk membuat laporan
router.post("/", createReport); 

// Endpoint GET untuk mengambil daftar laporan
router.get("/", getPublicReports); 

export default router;
