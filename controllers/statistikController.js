const db = require("../config/db");

// Helper function to build filter query
const buildFilter = (req) => {
    const { status, kategori, dateFrom, dateTo } = req.query;
    const params = [];
    let filter = "";

    if (status && status !== 'semua' && status !== 'null' && status !== 'undefined') {
        filter += " AND l.status_laporan = ?";
        params.push(status.toLowerCase().trim());
    }
    if (kategori && kategori !== 'semua' && kategori !== 'null' && kategori !== 'undefined') {
        filter += " AND k.nama_kategori = ?";
        params.push(kategori.trim());
    }
    if (dateFrom && dateFrom !== 'null' && dateFrom !== 'undefined' && dateFrom !== '') {
        filter += " AND DATE(l.tanggal_laporan) >= ?";
        params.push(dateFrom.trim());
    }
    if (dateTo && dateTo !== 'null' && dateTo !== 'undefined' && dateTo !== '') {
        filter += " AND DATE(l.tanggal_laporan) <= ?";
        params.push(dateTo.trim());
    }

    return { filter, params };
};

// GET /api/statistik/summary
exports.getSummary = async (req, res) => {
    console.log("============== [DEBUG GET SUMMARY] ==============");
    console.log("Query Params:", req.query);
    try {
        const { filter, params } = buildFilter(req);
        const query = `
            SELECT
                COUNT(*) as total,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'menunggu' THEN 1 ELSE 0 END), 0) as pending,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'valid' THEN 1 ELSE 0 END), 0) as valid,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'invalid' THEN 1 ELSE 0 END), 0) as invalid,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'diproses' THEN 1 ELSE 0 END), 0) as processed,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'selesai' THEN 1 ELSE 0 END), 0) as completed
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE 1=1 ${filter}
        `;
        console.log("SQL Query:", query);
        console.log("SQL Params:", params);
        
        const [rows] = await db.query(query, params);
        const summary = rows[0] || { total: 0, pending: 0, valid: 0, invalid: 0, processed: 0, completed: 0 };
        const completionRate = summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;
        
        console.log("Result Summary Data:", { ...summary, completionRate });
        console.log("=================================================");
        
        res.json({
            success: true,
            data: { ...summary, completionRate }
        });
    } catch (err) {
        console.error("Error getSummary:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/statistik/status
exports.getStatusBreakdown = async (req, res) => {
    console.log("============== [DEBUG GET STATUS BREAKDOWN] ==============");
    console.log("Query Params:", req.query);
    try {
        const { filter, params } = buildFilter(req);
        const query = `
            SELECT l.status_laporan as _id, COUNT(*) as total
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE 1=1 ${filter}
            GROUP BY l.status_laporan
        `;
        console.log("SQL Query:", query);
        console.log("SQL Params:", params);
        const [rows] = await db.query(query, params);
        console.log("Result Rows:", rows);
        console.log("==========================================================");
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error("Error getStatusBreakdown:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/statistik/kategori
exports.getCategoryBreakdown = async (req, res) => {
    console.log("============== [DEBUG GET CATEGORY BREAKDOWN] ==============");
    console.log("Query Params:", req.query);
    try {
        const { filter, params } = buildFilter(req);
        const query = `
            SELECT COALESCE(k.nama_kategori, 'Tanpa Kategori') as _id, COUNT(l.id_laporan) as total
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE 1=1 ${filter}
            GROUP BY _id
        `;
        console.log("SQL Query:", query);
        console.log("SQL Params:", params);
        const [rows] = await db.query(query, params);
        console.log("Result Rows:", rows);
        console.log("=============================================================");
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error("Error getCategoryBreakdown:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/statistik/trend
exports.getTrend = async (req, res) => {
    console.log("============== [DEBUG GET TREND] ==============");
    console.log("Query Params:", req.query);
    try {
        const { filter, params } = buildFilter(req);
        const { period = 'bulanan' } = req.query;
        const periodLower = (period || '').toLowerCase().trim();
        const dateFormat = (periodLower === 'harian' || periodLower === 'daily' || periodLower === 'day') 
            ? '%Y-%m-%d' 
            : '%Y-%m';

        const query = `
            SELECT DATE_FORMAT(l.tanggal_laporan, '${dateFormat}') as label, COUNT(*) as total
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE 1=1 ${filter}
            GROUP BY label
            ORDER BY label ASC
        `;
        console.log("SQL Query:", query);
        console.log("SQL Params:", params);
        const [rows] = await db.query(query, params);
        console.log("Result Rows Count:", rows.length);
        console.log("===============================================");
        res.json({ success: true, data: rows });
    } catch (err) {
        console.error("Error getTrend:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};

// GET /api/statistik/filter
exports.getFilteredData = async (req, res) => {
    console.log("============== [DEBUG GET FILTERED DATA] ==============");
    console.log("Query Params:", req.query);
    try {
        const { filter, params } = buildFilter(req);
        const { period = 'bulanan' } = req.query;
        const periodLower = (period || '').toLowerCase().trim();

        const summaryQuery = `
            SELECT
                COUNT(*) as total,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'menunggu' THEN 1 ELSE 0 END), 0) as pending,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'valid' THEN 1 ELSE 0 END), 0) as valid,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'invalid' THEN 1 ELSE 0 END), 0) as invalid,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'diproses' THEN 1 ELSE 0 END), 0) as processed,
                COALESCE(SUM(CASE WHEN l.status_laporan = 'selesai' THEN 1 ELSE 0 END), 0) as completed
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE 1=1 ${filter}
        `;

        const statusQuery = `
            SELECT l.status_laporan as _id, COUNT(*) as total
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE 1=1 ${filter}
            GROUP BY l.status_laporan
        `;

        const categoryQuery = `
            SELECT COALESCE(k.nama_kategori, 'Tanpa Kategori') as _id, COUNT(l.id_laporan) as total
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE 1=1 ${filter}
            GROUP BY _id
        `;

        const dateFormat = (periodLower === 'harian' || periodLower === 'daily' || periodLower === 'day') 
            ? '%Y-%m-%d' 
            : '%Y-%m';
            
        const trendQuery = `
            SELECT DATE_FORMAT(l.tanggal_laporan, '${dateFormat}') as label, COUNT(*) as total
            FROM laporan l
            LEFT JOIN kategori k ON l.id_kategori = k.id_kategori
            WHERE 1=1 ${filter}
            GROUP BY label
            ORDER BY label ASC
        `;

        console.log("SQL Summary Query:", summaryQuery);
        console.log("SQL Status Query:", statusQuery);
        console.log("SQL Category Query:", categoryQuery);
        console.log("SQL Trend Query:", trendQuery);
        console.log("SQL Params:", params);

        const [summaryRows] = await db.query(summaryQuery, params);
        const [statusRows] = await db.query(statusQuery, params);
        const [categoryRows] = await db.query(categoryQuery, params);
        const [trendRows] = await db.query(trendQuery, params);

        const summary = summaryRows[0] || { total: 0, pending: 0, valid: 0, invalid: 0, processed: 0, completed: 0 };
        const completionRate = summary.total > 0 ? Math.round((summary.completed / summary.total) * 100) : 0;

        console.log("Result Summary Data:", { ...summary, completionRate });
        console.log("Result Status Rows Count:", statusRows.length, statusRows);
        console.log("Result Category Rows Count:", categoryRows.length, categoryRows);
        console.log("Result Trend Rows Count:", trendRows.length, trendRows);
        console.log("=======================================================");

        res.json({
            success: true,
            data: {
                summary: { ...summary, completionRate },
                byStatus: statusRows,
                byCategory: categoryRows,
                byTrend: trendRows
            }
        });
    } catch (err) {
        console.error("Error getFilteredData:", err);
        res.status(500).json({ success: false, message: err.message });
    }
};
