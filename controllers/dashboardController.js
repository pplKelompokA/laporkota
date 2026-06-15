const db = require("../config/db");
const LaporanModel = require("../models/Laporan");
const KategoriModel = require("../models/Kategori");
const { sendResponse, handleError, generateId } = require("../utils/helper");

// Get comprehensive dashboard statistics
exports.getStatistics = (req, res) => {
    const statusLabels = ["menunggu", "diverifikasi", "diproses", "selesai", "ditolak"];

    let query = `
        SELECT
            COUNT(*) as total,
            COALESCE(SUM(CASE WHEN status_laporan = 'menunggu' THEN 1 ELSE 0 END), 0) as pending,
            COALESCE(SUM(CASE WHEN status_laporan = 'diverifikasi' THEN 1 ELSE 0 END), 0) as verified,
            COALESCE(SUM(CASE WHEN status_laporan = 'diproses' THEN 1 ELSE 0 END), 0) as processed,
            COALESCE(SUM(CASE WHEN status_laporan = 'selesai' THEN 1 ELSE 0 END), 0) as completed,
            COALESCE(SUM(CASE WHEN status_laporan = 'ditolak' THEN 1 ELSE 0 END), 0) as rejected
        FROM laporan
    `;

    db.query(query, (err, summaryResults) => {
        if (err) return handleError(res, err);

        // Get status breakdown
        const statusQuery = `
            SELECT status_laporan, COUNT(*) as count
            FROM laporan
            GROUP BY status_laporan
        `;

        db.query(statusQuery, (err, statusResults) => {
            if (err) return handleError(res, err);

            // Get category breakdown
            const categoryQuery = `
                SELECT k.id_kategori, k.nama_kategori, COUNT(l.id_laporan) as count
                FROM laporan l
                RIGHT JOIN kategori k ON l.id_kategori = k.id_kategori
                WHERE k.status_kategori = 'aktif'
                GROUP BY l.id_kategori, k.nama_kategori
            `;

            db.query(categoryQuery, (err, categoryResults) => {
                if (err) return handleError(res, err);

                // Get average response time
                const avgTimeQuery = `
                    SELECT
                        AVG(TIMESTAMPDIFF(HOUR, tanggal_laporan, COALESCE(tanggal_selesai, NOW()))) as avgResponseTime,
                        COUNT(*) as completedReports
                    FROM laporan
                    WHERE status_laporan = 'selesai'
                `;

                db.query(avgTimeQuery, (err, timeResults) => {
                    if (err) return handleError(res, err);

                    const summary = summaryResults[0];
                    const statistics = {
                        summary: {
                            total: summary.total,
                            pending: summary.pending,
                            verified: summary.verified,
                            processed: summary.processed,
                            completed: summary.completed,
                            rejected: summary.rejected
                        },
                        byStatus: {},
                        byCategory: {},
                        avgResponseTime: timeResults[0]?.avgResponseTime || 0,
                        completedReports: timeResults[0]?.completedReports || 0
                    };

                    // Format status data
                    statusResults.forEach(item => {
                        statistics.byStatus[item.status_laporan] = item.count;
                    });

                    // Format category data
                    categoryResults.forEach(item => {
                        if (item.count > 0) {
                            statistics.byCategory[item.nama_kategori] = item.count;
                        }
                    });

                    sendResponse(res, 200, "Statistik dashboard berhasil diambil", statistics);
                });
            });
        });
    });
};

// Get priority reports (sorted by vote/support)
exports.getPriorityReports = (req, res) => {
    const limit = parseInt(req.query.limit) || 10;

    const query = `
        SELECT
            l.id_laporan,
            l.judul_laporan,
            l.status_laporan,
            k.nama_kategori,
            COUNT(dl.id_dukungan) as vote_count,
            l.tanggal_laporan,
            DATEDIFF(NOW(), l.tanggal_laporan) as days_old
        FROM laporan l
        JOIN kategori k ON l.id_kategori = k.id_kategori
        LEFT JOIN dukungan_laporan dl ON l.id_laporan = dl.id_laporan
        GROUP BY l.id_laporan
        ORDER BY vote_count DESC, l.tanggal_laporan DESC
        LIMIT ?
    `;

    db.query(query, [limit], (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, "Laporan prioritas berhasil diambil", results);
    });
};

// Get recent activities
exports.getActivities = (req, res) => {
    const limit = parseInt(req.query.limit) || 20;

    // Get new reports
    const newReportsQuery = `
        SELECT
            'laporan_baru' as activity_type,
            l.id_laporan as entity_id,
            l.judul_laporan as title,
            l.tanggal_laporan as timestamp,
            k.nama_kategori as category,
            'New Report' as description
        FROM laporan l
        JOIN kategori k ON l.id_kategori = k.id_kategori
        ORDER BY l.tanggal_laporan DESC
        LIMIT ?
    `;

    db.query(newReportsQuery, [limit], (err, newReports) => {
        if (err) return handleError(res, err);

        // Get status changes
        const statusChangeQuery = `
            SELECT
                'status_change' as activity_type,
                sh.id_laporan as entity_id,
                l.judul_laporan as title,
                sh.changed_at as timestamp,
                sh.status as new_status,
                CONCAT('Status changed to: ', sh.status) as description
            FROM status_history sh
            JOIN laporan l ON sh.id_laporan = l.id_laporan
            ORDER BY sh.changed_at DESC
            LIMIT ?
        `;

        db.query(statusChangeQuery, [limit], (err, statusChanges) => {
            if (err) return handleError(res, err);

            // Get recent comments
            const commentQuery = `
                SELECT
                    'komentar_baru' as activity_type,
                    c.id_laporan as entity_id,
                    l.judul_laporan as title,
                    c.created_at as timestamp,
                    c.isi_komentar as description,
                    u.nama as user_name
                FROM komentar c
                JOIN laporan l ON c.id_laporan = l.id_laporan
                LEFT JOIN users u ON c.id_user = u.id_user
                ORDER BY c.created_at DESC
                LIMIT ?
            `;

            db.query(commentQuery, [limit], (err, comments) => {
                if (err) return handleError(res, err);

                // Combine and sort all activities
                const activities = [
                    ...newReports.map(r => ({ ...r, timestamp: new Date(r.timestamp) })),
                    ...statusChanges.map(s => ({ ...s, timestamp: new Date(s.timestamp) })),
                    ...comments.map(c => ({ ...c, timestamp: new Date(c.timestamp) }))
                ].sort((a, b) => b.timestamp - a.timestamp).slice(0, limit);

                sendResponse(res, 200, "Aktivitas terbaru berhasil diambil", activities);
            });
        });
    });
};

// Get trends data (daily/weekly/monthly)
exports.getTrends = (req, res) => {
    const period = req.query.period || 'daily'; // daily, weekly, monthly
    let dateFormat = '%Y-%m-%d'; // daily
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
            DATE_FORMAT(tanggal_laporan, ?) as period,
            COUNT(*) as total,
            SUM(CASE WHEN status_laporan = 'menunggu' THEN 1 ELSE 0 END) as pending,
            SUM(CASE WHEN status_laporan = 'diverifikasi' THEN 1 ELSE 0 END) as verified,
            SUM(CASE WHEN status_laporan = 'diproses' THEN 1 ELSE 0 END) as processed,
            SUM(CASE WHEN status_laporan = 'selesai' THEN 1 ELSE 0 END) as completed,
            SUM(CASE WHEN status_laporan = 'ditolak' THEN 1 ELSE 0 END) as rejected
        FROM laporan
        WHERE tanggal_laporan >= DATE_SUB(NOW(), INTERVAL ? DAY)
        GROUP BY DATE_FORMAT(tanggal_laporan, ?)
        ORDER BY period ASC
    `;

    db.query(query, [dateFormat, intervalDays, dateFormat], (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, "Tren laporan berhasil diambil", results);
    });
};

// Get alerts for urgent/pending reports
exports.getAlerts = (req, res) => {
    const query = `
        SELECT
            l.id_laporan,
            l.judul_laporan,
            l.status_laporan,
            k.nama_kategori,
            DATEDIFF(NOW(), l.tanggal_laporan) as days_pending,
            COUNT(dl.id_dukungan) as vote_count,
            CASE
                WHEN DATEDIFF(NOW(), l.tanggal_laporan) > 7 AND l.status_laporan = 'menunggu' THEN 'overdue'
                WHEN COUNT(dl.id_dukungan) > 10 THEN 'high_priority'
                WHEN l.status_laporan = 'menunggu' THEN 'pending'
                ELSE 'normal'
            END as alert_level
        FROM laporan l
        JOIN kategori k ON l.id_kategori = k.id_kategori
        LEFT JOIN dukungan_laporan dl ON l.id_laporan = dl.id_laporan
        WHERE l.status_laporan IN ('menunggu', 'diverifikasi')
           OR (DATEDIFF(NOW(), l.tanggal_laporan) > 7 AND l.status_laporan = 'menunggu')
           OR COUNT(dl.id_dukungan) > 10
        GROUP BY l.id_laporan
        ORDER BY alert_level DESC, days_pending DESC, vote_count DESC
    `;

    db.query(query, (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, "Alerts berhasil diambil", results);
    });
};

// Get data for different chart types
exports.getChartData = (req, res) => {
    const chartType = req.query.type || 'status'; // status, category, trend

    if (chartType === 'status') {
        const query = `
            SELECT status_laporan as label, COUNT(*) as value
            FROM laporan
            GROUP BY status_laporan
        `;
        db.query(query, (err, results) => {
            if (err) return handleError(res, err);
            sendResponse(res, 200, "Chart data berhasil diambil", results);
        });
    } else if (chartType === 'category') {
        const query = `
            SELECT k.nama_kategori as label, COUNT(l.id_laporan) as value
            FROM laporan l
            RIGHT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE k.status_kategori = 'aktif'
            GROUP BY l.id_kategori, k.nama_kategori
        `;
        db.query(query, (err, results) => {
            if (err) return handleError(res, err);
            sendResponse(res, 200, "Chart data berhasil diambil", results);
        });
    } else if (chartType === 'trend') {
        const days = parseInt(req.query.days) || 30;
        const query = `
            SELECT
                DATE(tanggal_laporan) as date,
                COUNT(*) as count
            FROM laporan
            WHERE tanggal_laporan >= DATE_SUB(NOW(), INTERVAL ? DAY)
            GROUP BY DATE(tanggal_laporan)
            ORDER BY date ASC
        `;
        db.query(query, [days], (err, results) => {
            if (err) return handleError(res, err);
            sendResponse(res, 200, "Chart data berhasil diambil", results);
        });
    }
};

// Get filtered reports for dashboard
exports.getFilteredReports = (req, res) => {
    const { status, kategori, dateFrom, dateTo, limit = 50, offset = 0 } = req.query;
    let query = `
        SELECT
            l.id_laporan,
            l.judul_laporan,
            l.status_laporan,
            k.nama_kategori,
            l.tanggal_laporan,
            COUNT(dl.id_dukungan) as vote_count,
            DATEDIFF(NOW(), l.tanggal_laporan) as days_old
        FROM laporan l
        JOIN kategori k ON l.id_kategori = k.id_kategori
        LEFT JOIN dukungan_laporan dl ON l.id_laporan = dl.id_laporan
        WHERE 1=1
    `;
    const params = [];

    if (status) {
        query += " AND l.status_laporan = ?";
        params.push(status);
    }

    if (kategori) {
        query += " AND l.id_kategori = ?";
        params.push(kategori);
    }

    if (dateFrom) {
        query += " AND l.tanggal_laporan >= ?";
        params.push(dateFrom);
    }

    if (dateTo) {
        query += " AND l.tanggal_laporan <= ?";
        params.push(dateTo + ' 23:59:59');
    }

    query += " GROUP BY l.id_laporan ORDER BY l.tanggal_laporan DESC LIMIT ? OFFSET ?";
    params.push(parseInt(limit), parseInt(offset));

    db.query(query, params, (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, "Laporan terfilter berhasil diambil", results);
    });
};

// Export data (placeholder for Excel/PDF export - implemented in separate route)
exports.exportData = (req, res) => {
    const { format, status, kategori } = req.query;

    if (!['excel', 'pdf'].includes(format)) {
        return sendResponse(res, 400, "Format tidak valid (gunakan 'excel' atau 'pdf')", null);
    }

    // Get filtered data for export
    let query = `
        SELECT
            l.id_laporan,
            l.judul_laporan,
            l.status_laporan,
            k.nama_kategori,
            l.lokasi_alamat,
            l.tanggal_laporan,
            COUNT(dl.id_dukungan) as vote_count
        FROM laporan l
        JOIN kategori k ON l.id_kategori = k.id_kategori
        LEFT JOIN dukungan_laporan dl ON l.id_laporan = dl.id_laporan
        WHERE 1=1
    `;
    const params = [];

    if (status) {
        query += " AND l.status_laporan = ?";
        params.push(status);
    }

    if (kategori) {
        query += " AND l.id_kategori = ?";
        params.push(kategori);
    }

    query += " GROUP BY l.id_laporan ORDER BY l.tanggal_laporan DESC";

    db.query(query, params, (err, results) => {
        if (err) return handleError(res, err);

        if (format === 'excel') {
            const ExcelJS = require('exceljs');
            const workbook = new ExcelJS.Workbook();
            const worksheet = workbook.addWorksheet('Laporan');

            // Add headers
            worksheet.columns = [
                { header: 'ID Laporan', key: 'id_laporan', width: 15 },
                { header: 'Judul', key: 'judul_laporan', width: 30 },
                { header: 'Kategori', key: 'nama_kategori', width: 15 },
                { header: 'Status', key: 'status_laporan', width: 15 },
                { header: 'Lokasi', key: 'lokasi_alamat', width: 25 },
                { header: 'Tanggal', key: 'tanggal_laporan', width: 15 },
                { header: 'Vote', key: 'vote_count', width: 8 }
            ];

            // Add data rows
            results.forEach(row => {
                worksheet.addRow(row);
            });

            // Style header
            worksheet.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
            worksheet.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };

            // Send Excel file
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
            res.setHeader('Content-Disposition', 'attachment; filename="laporan_export.xlsx"');

            workbook.xlsx.write(res).then(() => {
                res.end();
            }).catch(err => {
                handleError(res, err);
            });
        } else if (format === 'pdf') {
            const PDFDocument = require('pdfkit');
            const doc = new PDFDocument();

            res.setHeader('Content-Type', 'application/pdf');
            res.setHeader('Content-Disposition', 'attachment; filename="laporan_export.pdf"');

            doc.pipe(res);

            // Add title
            doc.fontSize(16).text('Laporan Fasilitas Umum', { align: 'center' });
            doc.fontSize(10).text(`Tanggal Export: ${new Date().toLocaleString('id-ID')}`, { align: 'center' });
            doc.moveDown();

            // Add summary
            doc.fontSize(11).text('Ringkasan Data:', { underline: true });
            doc.fontSize(10).text(`Total Laporan: ${results.length}`);
            doc.moveDown();

            // Add table-like data
            doc.fontSize(10).text('Detail Laporan:');
            doc.moveDown(0.5);

            results.forEach((report, index) => {
                doc.fontSize(9)
                    .text(`${index + 1}. ${report.judul_laporan}`, { width: 500 })
                    .text(`   Kategori: ${report.nama_kategori} | Status: ${report.status_laporan}`, { width: 500 })
                    .text(`   Lokasi: ${report.lokasi_alamat}`, { width: 500 })
                    .text(`   Tanggal: ${new Date(report.tanggal_laporan).toLocaleString('id-ID')} | Vote: ${report.vote_count}`, { width: 500 })
                    .moveDown(0.5);
            });

            doc.end();
        }
    });
};

// Get recent reports
exports.getRecentReports = (req, res) => {
    const filters = {
        limit: parseInt(req.query.limit) || 5,
        offset: 0
    };

    LaporanModel.getAll(filters, (err, results) => {
        if (err) return handleError(res, err);
        sendResponse(res, 200, "Laporan terbaru berhasil diambil", results);
    });
};

// Get dashboard overview
exports.getDashboardOverview = (req, res) => {
    // Get total laporan
    LaporanModel.getTotal((err1, totalResults) => {
        if (err1) return handleError(res, err1);

        // Get count by status
        LaporanModel.getCountByStatus((err2, statusResults) => {
            if (err2) return handleError(res, err2);

            // Get recent reports
            const filters = { limit: 5, offset: 0 };
            LaporanModel.getAll(filters, (err3, recentResults) => {
                if (err3) return handleError(res, err3);

                const overview = {
                    total: totalResults[0].total,
                    statusBreakdown: {},
                    recentReports: recentResults
                };

                // Format status data
                statusResults.forEach(item => {
                    overview.statusBreakdown[item.status_laporan] = item.count;
                });

                sendResponse(res, 200, "Dashboard overview berhasil diambil", overview);
            });
        });
    });
};

module.exports = exports;
