const express = require("express");
const router = express.Router();
const { getAllPetugas, getPetugasById, createPetugas, updatePetugas, deletePetugas } = require("../controllers/petugasController");
const { verifyToken } = require("../middleware/auth");

router.get("/", getAllPetugas);
router.get("/:id", getPetugasById);
router.post("/", verifyToken, createPetugas);
router.put("/:id", verifyToken, updatePetugas);
router.delete("/:id", verifyToken, deletePetugas);

module.exports = router;
