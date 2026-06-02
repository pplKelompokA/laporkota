const express = require('express');
const router = express.Router();
const DashboardController = require('../controllers/DashboardController');

// GET statistics
router.get('/statistics', DashboardController.getStatistics);

// GET priority reports
router.get('/priority-reports', DashboardController.getPriorityReports);

// GET recent activities
router.get('/activities', DashboardController.getActivities);

// GET trends data
router.get('/trends', DashboardController.getTrends);

// GET alerts
router.get('/alerts', DashboardController.getAlerts);

// GET chart data
router.get('/chart-data', DashboardController.getChartData);

// GET filtered reports
router.get('/filtered-reports', DashboardController.getFilteredReports);

// GET dashboard overview
router.get('/overview', DashboardController.getDashboardOverview);

// GET recent reports
router.get('/recent-reports', DashboardController.getRecentReports);

// EXPORT reports to Excel or PDF
router.get('/export', DashboardController.exportReportStatistics);

module.exports = router;
