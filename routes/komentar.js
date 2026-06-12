const express = require("express");
const router = express.Router();
const komentarController = require("../controllers/komentarController");



router.post("/", komentarController.createKomentar);
router.get("/:id_laporan", komentarController.getKomentarByLaporan);

module.exports = router;