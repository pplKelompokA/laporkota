// laporkota/routes/laporan.js
import express from "express";
import { createReport, getPublicReports } from "../controllers/ReportController.js"; // Pastikan import getPublicReports

const router = express.Router();

router.post("/laporan", createReport);
router.get("/laporan", getPublicReports);
router.get("/", getPublicReports); 

export default router;
