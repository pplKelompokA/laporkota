const express = require('express');
const router = express.Router();
const statistikController = require('../controllers/statistikController');

router.get('/summary', statistikController.getSummary);
router.get('/status', statistikController.getStatusBreakdown);
router.get('/kategori', statistikController.getCategoryBreakdown);
router.get('/trend', statistikController.getTrend);
router.get('/filter', statistikController.getFilteredData);

module.exports = router;
