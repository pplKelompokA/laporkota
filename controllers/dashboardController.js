const db = require("../config/db");
const LaporanModel = require("../models/Laporan");

// Get comprehensive dashboard statistics
exports.getStatistics = (req, res) => {
    let query = `
        SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'Menunggu' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'Valid' THEN 1 ELSE 0 END) as verified,
            SUM(CASE WHEN status = 'Diproses' THEN 1 ELSE 0 END) as processed,
            SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'Invalid' THEN 1 ELSE 0 END) as rejected
        FROM laporan
    `;

    db.query(query, (err, summaryResults) => {
        if (err) {
            console.error("Query error:", err);
            return res.status(500).json({ success: false, message: "Error mengambil statistik", error: err.message });
        }

        // Get status breakdown
        const statusQuery = `
            SELECT status, COUNT(*) as count
            FROM laporan
            GROUP BY status
        `;

        db.query(statusQuery, (err, statusResults) => {
            if (err) {
                return res.status(500).json({ success: false, message: "Error mengambil breakdown status" });
            }

            // Get category breakdown
            const categoryQuery = `
                SELECT kategori, COUNT(*) as count
                FROM laporan
                GROUP BY kategori
            `;

            db.query(categoryQuery, (err, categoryResults) => {
                if (err) {
                    return res.status(500).json({ success: false, message: "Error mengambil breakdown kategori" });
                }

                const summary = summaryResults[0];
                const statistics = {
                    success: true,
                    summary: {
                        total: summary.total,
                        pending: summary.pending,
                        verified: summary.verified,
                        processed: summary.processed,
                        completed: summary.completed,
                        rejected: summary.rejected
                    },
                    byStatus: {},
                    byCategory: {}
                };

                statusResults.forEach(item => {
                    statistics.byStatus[item.status] = item.count;
                });

                categoryResults.forEach(item => {
                    statistics.byCategory[item.kategori] = item.count;
                });

                res.json(statistics);
            });
        });
    });
};

// Get priority reports
exports.getPriorityReports = (req, res) => {
    const limit = parseInt(req.query.limit) || 10;

    const query = `
        SELECT id, judul, status, kategori, tanggal, id_petugas
        FROM laporan
        WHERE status = 'Menunggu'
        ORDER BY tanggal ASC
        LIMIT ?
    `;

    db.query(query, [limit], (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Error mengambil laporan prioritas" });
        }
        res.json({ success: true, data: results });
    });
};

// Get recent activities
exports.getActivities = (req, res) => {
    const limit = parseInt(req.query.limit) || 10;

    const query = `
        SELECT id, judul, status, kategori, tanggal
        FROM laporan
        ORDER BY tanggal DESC
        LIMIT ?
    `;

    db.query(query, [limit], (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Error mengambil aktivitas" });
        }
        res.json({ success: true, data: results });
    });
};

// Get trends data
exports.getTrends = (req, res) => {
    const period = req.query.period || 'daily';
    let dateFormat = '%Y-%m-%d';
    let intervalDays = 30;

    if (period === 'weekly') {
        dateFormat = '%Y-W%w';
        intervalDays = 90;
    } else if (period === 'monthly') {
        dateFormat = '%Y-%m';
        intervalDays = 365;
    }

    const query = `
        SELECT
            DATE_FORMAT(tanggal, ?) as period,
            COUNT(*) as total,
            SUM(CASE WHEN status = 'Menunggu' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'Valid' THEN 1 ELSE 0 END) as verified,
            SUM(CASE WHEN status = 'Diproses' THEN 1 ELSE 0 END) as processed,
            SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'Invalid' THEN 1 ELSE 0 END) as rejected
        FROM laporan
        WHERE tanggal >= DATE_SUB(NOW(), INTERVAL ? DAY)
        GROUP BY DATE_FORMAT(tanggal, ?)
        ORDER BY period ASC
    `;

    db.query(query, [dateFormat, intervalDays, dateFormat], (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Error mengambil tren" });
        }
        res.json({ success: true, data: results });
    });
};

// Get alerts
exports.getAlerts = (req, res) => {
    const query = `
        SELECT id, judul, status, kategori, tanggal,
               DATEDIFF(NOW(), tanggal) as days_pending
        FROM laporan
        WHERE status = 'Menunggu' OR status = 'Diproses'
        ORDER BY tanggal ASC
    `;

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Error mengambil alerts" });
        }
        res.json({ success: true, data: results });
    });
};

// Get chart data
exports.getChartData = (req, res) => {
    const chartType = req.query.type || 'status';

    if (chartType === 'status') {
        const query = `
            SELECT status as label, COUNT(*) as value
            FROM laporan
            GROUP BY status
        `;
        db.query(query, (err, results) => {
            if (err) {
                return res.status(500).json({ success: false, message: "Error mengambil chart data" });
            }
            res.json({ success: true, data: results });
        });
    } else if (chartType === 'category') {
        const query = `
            SELECT kategori as label, COUNT(*) as value
            FROM laporan
            GROUP BY kategori
        `;
        db.query(query, (err, results) => {
            if (err) {
                return res.status(500).json({ success: false, message: "Error mengambil chart data" });
            }
            res.json({ success: true, data: results });
        });
    } else if (chartType === 'trend') {
        const days = parseInt(req.query.days) || 30;
        const query = `
            SELECT DATE(tanggal) as date, COUNT(*) as count
            FROM laporan
            WHERE tanggal >= DATE_SUB(NOW(), INTERVAL ? DAY)
            GROUP BY DATE(tanggal)
            ORDER BY date ASC
        `;
        db.query(query, [days], (err, results) => {
            if (err) {
                return res.status(500).json({ success: false, message: "Error mengambil chart data" });
            }
            res.json({ success: true, data: results });
        });
    }
};

// Get filtered reports
exports.getFilteredReports = (req, res) => {
    const { status, kategori, dateFrom, dateTo, limit = 50, offset = 0 } = req.query;
    let query = `
        SELECT id, judul, status, kategori, tanggal, id_petugas
        FROM laporan
        WHERE 1=1
    `;
    const params = [];

    if (status && status !== 'semua') {
        query += " AND status = ?";
        params.push(status);
    }

    if (kategori && kategori !== 'semua') {
        query += " AND kategori = ?";
        params.push(kategori);
    }

    if (dateFrom) {
        query += " AND DATE(tanggal) >= ?";
        params.push(dateFrom);
    }

    if (dateTo) {
        query += " AND DATE(tanggal) <= ?";
        params.push(dateTo);
    }

    query += " ORDER BY tanggal DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    db.query(query, params, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Error mengambil laporan terfilter" });
        }
        res.json({ success: true, data: results });
    });
};

// Export report statistics
exports.exportReportStatistics = (req, res) => {
    const { format, status, kategori, dariTanggal, sampaiTanggal } = req.query;

    if (!['excel', 'pdf'].includes(format)) {
        return res.status(400).json({ success: false, message: "Format tidak valid" });
    }

    let query = `SELECT * FROM laporan WHERE 1=1`;
    const params = [];

    if (status && status !== 'semua') {
        query += " AND status = ?";
        params.push(status);
    }

    if (kategori && kategori !== 'semua') {
        query += " AND kategori = ?";
        params.push(kategori);
    }

    if (dariTanggal) {
        query += " AND DATE(tanggal) >= ?";
        params.push(dariTanggal);
    }

    if (sampaiTanggal) {
        query += " AND DATE(tanggal) <= ?";
        params.push(sampaiTanggal);
    }

    query += " ORDER BY tanggal DESC";

    db.query(query, params, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Error mengambil data" });
        }

        if (!results || results.length === 0) {
            return res.status(404).json({ success: false, message: "Tidak ada data" });
        }

        // Placeholder - actual export logic should use exceljs/pdfkit
        res.json({ success: true, data: results, message: "Data siap diexport" });
    });
};

// Get recent reports
exports.getRecentReports = (req, res) => {
    const limit = parseInt(req.query.limit) || 5;

    const query = `
        SELECT id, judul, status, kategori, tanggal, id_petugas
        FROM laporan
        ORDER BY tanggal DESC
        LIMIT ?
    `;

    db.query(query, [limit], (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Error mengambil laporan terbaru" });
        }
        res.json({ success: true, data: results });
    });
};

// Get dashboard overview
exports.getDashboardOverview = (req, res) => {
    const query = `
        SELECT
            COUNT(*) as total,
            SUM(CASE WHEN status = 'Menunggu' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status = 'Valid' THEN 1 ELSE 0 END) as verified,
            SUM(CASE WHEN status = 'Diproses' THEN 1 ELSE 0 END) as processed,
            SUM(CASE WHEN status = 'Selesai' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status = 'Invalid' THEN 1 ELSE 0 END) as rejected
        FROM laporan
    `;

    db.query(query, (err, results) => {
        if (err) {
            return res.status(500).json({ success: false, message: "Error mengambil overview" });
        }

        const overview = results[0] || {};
        res.json({ success: true, data: overview });
    });
};

module.exports = exports;
