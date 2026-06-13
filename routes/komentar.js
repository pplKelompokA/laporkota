const express = require("express");
const router = express.Router();
const komentarController = require("../controllers/komentarController");
const { optionalAuth, verifyToken } = require("../middleware/auth");

router.post("/", verifyToken, komentarController.createKomentar);
router.post("/:id_komentar/report", verifyToken, komentarController.reportKomentar);
router.get("/:id_laporan", optionalAuth, komentarController.getKomentarByLaporan);

module.exports = router;
