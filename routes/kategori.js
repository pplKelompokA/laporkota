const express = require("express");
const router = express.Router();
const KategoriController = require("../controllers/KategoriController");

// GET all categories
router.get("/", KategoriController.getAll);

// GET category by ID
router.get("/:id", KategoriController.getById);

// POST create category
router.post("/", KategoriController.create);

// PUT update category
router.put("/:id", KategoriController.update);

// DELETE category
router.delete("/:id", KategoriController.delete);

module.exports = router;
