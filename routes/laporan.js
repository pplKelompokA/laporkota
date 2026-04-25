// laporkota/routes/laporan.js
import express from "express";
import { createReport, getPublicReports } from "../controllers/ReportController.js"; // Pastikan import getPublicReports

const router = express.Router();

router.post("/laporan", createReport);
router.get("/laporan", getPublicReports); // Endpoint baru untuk PBI ini

export default router;