<<<<<<< HEAD
function Dashboard() {
  return <h1>Dashboard</h1>;
}

export default Dashboard;
=======
const express = require("express");
const router = express.Router();
const DashboardController = require("../controllers/DashboardController");

// GET statistics (comprehensive)
router.get("/statistics", DashboardController.getStatistics);

// GET priority reports (sorted by votes)
router.get("/priority-reports", DashboardController.getPriorityReports);

// GET recent activities
router.get("/activities", DashboardController.getActivities);

// GET trends data (daily/weekly/monthly)
router.get("/trends", DashboardController.getTrends);

// GET alerts for urgent reports
router.get("/alerts", DashboardController.getAlerts);

// GET chart data
router.get("/chart-data", DashboardController.getChartData);

// GET filtered reports
router.get("/filtered-reports", DashboardController.getFilteredReports);

// GET export data (Excel/PDF)
router.get("/export", DashboardController.exportData);

// GET recent reports
router.get("/recent-reports", DashboardController.getRecentReports);

// GET dashboard overview
router.get("/overview", DashboardController.getDashboardOverview);

module.exports = router;
>>>>>>> 035fc99 (PROJ-77 Sebagai admin, saya ingin melihat dashboard statistik sehingga dapat melakukan monitoring.)
