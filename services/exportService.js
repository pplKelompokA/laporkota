const ExcelJS = require('exceljs');
const PDFDocument = require('pdfkit');

/**
 * Calculate statistics from filtered report data
 */
const calculateStatistics = (reportData) => {
    const total = reportData.length;

    // Initialize counters for both naming conventions
    const statusCount = {
        'Menunggu': 0, 'Pending': 0,
        'Diproses': 0, 'Valid': 0,
        'Selesai': 0, 'Invalid': 0,
        'Ditolak': 0
    };

    reportData.forEach(report => {
        const status = report.status_laporan?.trim() || 'Pending';
        if (statusCount.hasOwnProperty(status)) {
            statusCount[status]++;
        }
    });

    // Map to standard status names (use either naming convention)
    const menungguCount = statusCount['Menunggu'] || statusCount['Pending'] || 0;
    const diaksesCount = statusCount['Diproses'] || statusCount['Valid'] || 0;
    const selesaiCount = statusCount['Selesai'] || 0;
    const ditolakCount = statusCount['Ditolak'] || statusCount['Invalid'] || 0;

    const validCount = diaksesCount; // "Valid" from simple schema = "Diproses"
    const invalidCount = ditolakCount; // "Invalid" from simple schema = "Ditolak"

    const completionRate = total > 0 ? ((selesaiCount / total) * 100).toFixed(2) : 0;

    return {
        total,
        menunggu: menungguCount,
        diproses: diaksesCount,
        selesai: selesaiCount,
        ditolak: ditolakCount,
        valid: validCount,
        invalid: invalidCount,
        completionRate: parseFloat(completionRate)
    };
};

/**
 * Format date to Indonesian locale
 */
const formatDateIndonesian = (date) => {
    if (!date) return '-';
    return new Date(date).toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};

/**
 * Generate Excel export with 2 worksheets (Summary + Detail)
 */
const generateExcelExport = async (reportData, filters, statistics) => {
    const workbook = new ExcelJS.Workbook();

    // ===== WORKSHEET 1: SUMMARY =====
    const summarySheet = workbook.addWorksheet('Ringkasan');

    // Title
    summarySheet.mergeCells('A1:D1');
    const titleCell = summarySheet.getCell('A1');
    titleCell.value = 'STATISTIK LAPORAN FASILITAS UMUM';
    titleCell.font = { bold: true, size: 14, color: { argb: 'FFFFFFFF' } };
    titleCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };
    titleCell.alignment = { horizontal: 'center', vertical: 'center' };
    summarySheet.getRow(1).height = 25;

    // Export timestamp
    summarySheet.mergeCells('A2:D2');
    const timestampCell = summarySheet.getCell('A2');
    const now = new Date().toLocaleString('id-ID');
    timestampCell.value = `Tanggal Export: ${now}`;
    timestampCell.font = { size: 11, italic: true };
    timestampCell.alignment = { horizontal: 'center' };
    summarySheet.getRow(2).height = 20;

    // Empty row
    summarySheet.getRow(3).height = 10;

    // Filters Applied Section
    let currentRow = 4;
    const filtersCell = summarySheet.getCell(`A${currentRow}`);
    filtersCell.value = 'Filter Yang Diterapkan:';
    filtersCell.font = { bold: true, size: 11, color: { argb: 'FF1E293B' } };
    currentRow++;

    if (filters.status && filters.status !== 'semua') {
        summarySheet.getCell(`A${currentRow}`).value = `Status: ${filters.status}`;
        currentRow++;
    }
    if (filters.kategori) {
        summarySheet.getCell(`A${currentRow}`).value = `Kategori: ${filters.kategori}`;
        currentRow++;
    }
    if (filters.dariTanggal) {
        summarySheet.getCell(`A${currentRow}`).value = `Dari Tanggal: ${filters.dariTanggal}`;
        currentRow++;
    }
    if (filters.sampaiTanggal) {
        summarySheet.getCell(`A${currentRow}`).value = `Sampai Tanggal: ${filters.sampaiTanggal}`;
        currentRow++;
    }
    if (!filters.status && !filters.kategori && !filters.dariTanggal && !filters.sampaiTanggal) {
        summarySheet.getCell(`A${currentRow}`).value = 'Tidak ada filter (Semua Data)';
        currentRow++;
    }

    currentRow += 2;

    // Statistics Table Header
    const statHeaderRow = currentRow;
    const statHeaders = ['Keterangan', 'Jumlah'];
    summarySheet.getCell(`A${statHeaderRow}`).value = statHeaders[0];
    summarySheet.getCell(`B${statHeaderRow}`).value = statHeaders[1];

    const headerRowStyle = {
        font: { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 },
        fill: { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } },
        alignment: { horizontal: 'center', vertical: 'center' },
        border: {
            top: { style: 'thin', color: { argb: 'FF000000' } },
            bottom: { style: 'thin', color: { argb: 'FF000000' } },
            left: { style: 'thin', color: { argb: 'FF000000' } },
            right: { style: 'thin', color: { argb: 'FF000000' } }
        }
    };
    summarySheet.getRow(statHeaderRow).height = 20;
    ['A', 'B'].forEach(col => summarySheet.getCell(`${col}${statHeaderRow}`).style = headerRowStyle);

    // Statistics Data
    const statsData = [
        ['Total Laporan', statistics.total],
        ['Menunggu', statistics.menunggu],
        ['Valid (Diverifikasi)', statistics.valid],
        ['Invalid (Ditolak)', statistics.invalid],
        ['Selesai', statistics.selesai],
        ['Completion Rate (%)', statistics.completionRate]
    ];

    const borderStyle = {
        top: { style: 'thin', color: { argb: 'FF000000' } },
        bottom: { style: 'thin', color: { argb: 'FF000000' } },
        left: { style: 'thin', color: { argb: 'FF000000' } },
        right: { style: 'thin', color: { argb: 'FF000000' } }
    };

    statsData.forEach((row, index) => {
        const rowNum = statHeaderRow + index + 1;
        summarySheet.getCell(`A${rowNum}`).value = row[0];
        summarySheet.getCell(`B${rowNum}`).value = row[1];
        summarySheet.getCell(`A${rowNum}`).alignment = { horizontal: 'left' };
        summarySheet.getCell(`B${rowNum}`).alignment = { horizontal: 'center' };
        summarySheet.getCell(`A${rowNum}`).border = borderStyle;
        summarySheet.getCell(`B${rowNum}`).border = borderStyle;
        summarySheet.getRow(rowNum).height = 18;
    });

    summarySheet.columns = [
        { width: 25 },
        { width: 15 }
    ];

    // ===== WORKSHEET 2: DETAIL LAPORAN =====
    const detailSheet = workbook.addWorksheet('Detail Laporan');

    // Column definitions
    detailSheet.columns = [
        { header: 'ID Laporan', key: 'id_laporan', width: 15 },
        { header: 'Judul', key: 'judul_laporan', width: 30 },
        { header: 'Kategori', key: 'nama_kategori', width: 18 },
        { header: 'Lokasi', key: 'lokasi_alamat', width: 25 },
        { header: 'Status', key: 'status_laporan', width: 15 },
        { header: 'Tanggal Dibuat', key: 'tanggal_laporan', width: 18 },
        { header: 'Nama Pelapor', key: 'nama_pelapor', width: 18 },
        { header: 'Voting', key: 'vote_count', width: 10 }
    ];

    // Header styling
    const headerRow = detailSheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' }, size: 11 };
    headerRow.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } };
    headerRow.height = 20;
    headerRow.alignment = { horizontal: 'center', vertical: 'center', wrapText: true };

    // Add header border
    headerRow.eachCell((cell) => {
        cell.border = {
            top: { style: 'thin', color: { argb: 'FF000000' } },
            bottom: { style: 'thin', color: { argb: 'FF000000' } },
            left: { style: 'thin', color: { argb: 'FF000000' } },
            right: { style: 'thin', color: { argb: 'FF000000' } }
        };
    });

    // Add data rows
    reportData.forEach((report, index) => {
        const row = detailSheet.addRow({
            id_laporan: report.id_laporan,
            judul_laporan: report.judul_laporan,
            nama_kategori: report.nama_kategori,
            lokasi_alamat: report.lokasi_alamat,
            status_laporan: report.status_laporan,
            tanggal_laporan: formatDateIndonesian(report.tanggal_laporan),
            nama_pelapor: report.nama_pelapor || '-',
            vote_count: report.vote_count || 0
        });

        row.height = 18;
        row.alignment = { vertical: 'top', wrapText: true };

        // Add borders to all cells
        row.eachCell((cell) => {
            cell.border = {
                top: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                bottom: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                left: { style: 'thin', color: { argb: 'FFE2E8F0' } },
                right: { style: 'thin', color: { argb: 'FFE2E8F0' } }
            };
        });

        // Alternate row coloring
        if (index % 2 === 0) {
            row.eachCell((cell) => {
                cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
            });
        }
    });

    return workbook;
};

/**
 * Generate PDF export with professional table formatting using native pdfkit
 */
const generatePdfExport = async (reportData, filters, statistics) => {
    return new Promise((resolve, reject) => {
        try {
            const doc = new PDFDocument({
                size: 'A4',
                margin: 30,
                bufferPages: true
            });

            // Title
            doc.fontSize(18)
                .font('Helvetica-Bold')
                .text('STATISTIK LAPORAN FASILITAS UMUM', { align: 'center' });

            // Export timestamp
            doc.fontSize(10)
                .font('Helvetica')
                .text(`Tanggal Export: ${new Date().toLocaleString('id-ID')}`, { align: 'center' });

            doc.moveDown(0.5);

            // Filters Applied Section
            doc.fontSize(11)
                .font('Helvetica-Bold')
                .text('Filter Yang Diterapkan:', { underline: true });

            doc.fontSize(10)
                .font('Helvetica');

            if (filters.status && filters.status !== 'semua' && filters.status !== '-') {
                doc.text(`• Status: ${filters.status}`);
            }
            if (filters.kategori && filters.kategori !== '-') {
                doc.text(`• Kategori: ${filters.kategori}`);
            }
            if (filters.dariTanggal && filters.dariTanggal !== '-') {
                doc.text(`• Dari Tanggal: ${filters.dariTanggal}`);
            }
            if (filters.sampaiTanggal && filters.sampaiTanggal !== '-') {
                doc.text(`• Sampai Tanggal: ${filters.sampaiTanggal}`);
            }
            if (filters.status === 'semua' && filters.kategori === '-' && filters.dariTanggal === '-' && filters.sampaiTanggal === '-') {
                doc.text('• Tidak ada filter (Semua Data)');
            }

            doc.moveDown(0.8);

            // Statistics Summary Table
            doc.fontSize(11)
                .font('Helvetica-Bold')
                .text('RINGKASAN STATISTIK', { underline: true });

            doc.moveDown(0.3);

            // Statistics table rows
            const tableY = doc.y;
            const col1X = 50;
            const col2X = 350;
            const rowHeight = 20;
            const colWidth = 250;

            // Header
            doc.rect(col1X, tableY, colWidth, rowHeight).stroke();
            doc.rect(col2X, tableY, 100, rowHeight).stroke();

            doc.fontSize(10).font('Helvetica-Bold').fillColor('#FFFFFF');
            doc.fill('#4472C4');
            doc.rect(col1X, tableY, colWidth, rowHeight).fill('#4472C4');
            doc.text('Keterangan', col1X + 5, tableY + 3, { width: colWidth - 10 });
            doc.rect(col2X, tableY, 100, rowHeight).fill('#4472C4');
            doc.text('Jumlah', col2X + 5, tableY + 3, { width: 90, align: 'center' });

            // Stats rows
            doc.fillColor('#000000');
            const statsData = [
                ['Total Laporan', statistics.total.toString()],
                ['Menunggu', statistics.menunggu.toString()],
                ['Diproses', statistics.diproses.toString()],
                ['Selesai', statistics.selesai.toString()],
                ['Ditolak', statistics.ditolak.toString()],
                ['Completion Rate (%)', statistics.completionRate.toString()]
            ];

            let currentY = tableY + rowHeight;
            statsData.forEach((row, idx) => {
                doc.rect(col1X, currentY, colWidth, rowHeight).stroke();
                doc.rect(col2X, currentY, 100, rowHeight).stroke();

                if (idx % 2 === 0) {
                    doc.rect(col1X, currentY, colWidth, rowHeight).fill('#F8FAFC');
                    doc.rect(col2X, currentY, 100, rowHeight).fill('#F8FAFC');
                }

                doc.font('Helvetica').fontSize(9).fillColor('#000000');
                doc.text(row[0], col1X + 5, currentY + 3, { width: colWidth - 10 });
                doc.text(row[1], col2X + 5, currentY + 3, { width: 90, align: 'center' });

                currentY += rowHeight;
            });

            doc.moveDown(4);

            // Detail Reports Section
            doc.fontSize(11)
                .font('Helvetica-Bold')
                .text(`DETAIL LAPORAN (${reportData.length} Laporan)`, { underline: true });

            doc.moveDown(0.3);

            // Detail table header
            const detailTableY = doc.y;
            const colWidths = [30, 100, 60, 60, 60, 80, 60];
            const headers = ['No', 'Judul', 'Kategori', 'Status', 'Pelapor', 'Tanggal', 'Lokasi'];
            let colX = 50;

            doc.font('Helvetica-Bold').fontSize(8).fillColor('#FFFFFF');
            headers.forEach((header, i) => {
                doc.rect(colX, detailTableY, colWidths[i], 15).fill('#4472C4');
                doc.text(header, colX + 2, detailTableY + 2, { width: colWidths[i] - 4, fontSize: 8 });
                colX += colWidths[i];
            });

            // Detail table rows
            let detailY = detailTableY + 15;
            reportData.slice(0, 50).forEach((report, idx) => {
                if (detailY > 700) {
                    doc.addPage();
                    detailY = 50;
                }

                colX = 50;
                const values = [
                    (idx + 1).toString(),
                    report.judul_laporan?.substring(0, 15) + '...' || '-',
                    report.nama_kategori?.substring(0, 8) || '-',
                    report.status_laporan?.substring(0, 6) || '-',
                    report.nama_pelapor?.substring(0, 8) || '-',
                    formatDateIndonesian(report.tanggal_laporan).substring(0, 8),
                    report.lokasi_alamat?.substring(0, 8) || '-'
                ];

                // Alternate row colors
                if (idx % 2 === 0) {
                    headers.forEach((_, i) => {
                        doc.rect(colX, detailY, colWidths[i], 12).fill('#F8FAFC');
                        colX += colWidths[i];
                    });
                    colX = 50;
                }

                // Draw borders and text
                headers.forEach((header, i) => {
                    doc.rect(colX, detailY, colWidths[i], 12).stroke();
                    doc.font('Helvetica').fontSize(7).fillColor('#000000');
                    doc.text(values[i], colX + 2, detailY + 1, { width: colWidths[i] - 4, fontSize: 7 });
                    colX += colWidths[i];
                });

                detailY += 12;
            });

            // Footer with page numbers
            const pages = doc.bufferedPageRange();
            for (let i = 0; i < pages.count; i++) {
                doc.switchToPage(i);
                doc.fontSize(8)
                    .font('Helvetica')
                    .fillColor('#999999')
                    .text(`Halaman ${i + 1} dari ${pages.count}`, 50, doc.page.height - 20, { align: 'center' });
            }

            doc.end();

            const chunks = [];
            doc.on('data', chunk => chunks.push(chunk));
            doc.on('end', () => {
                resolve(Buffer.concat(chunks));
            });
            doc.on('error', reject);

        } catch (error) {
            reject(error);
        }
    });
};

/**
 * Log export to database
 */
const logExport = async (db, format, filtersApplied, recordCount, userId = null) => {
    return new Promise((resolve, reject) => {
        const query = `
            INSERT INTO export_log
            (format, filters_applied, record_count, user_id, created_at)
            VALUES (?, ?, ?, ?, NOW())
        `;

        db.query(
            query,
            [format, JSON.stringify(filtersApplied), recordCount, userId],
            (err, result) => {
                if (err) {
                    console.error('Error logging export:', err);
                    // Don't reject, just log warning - export should still succeed
                    resolve(false);
                } else {
                    resolve(true);
                }
            }
        );
    });
};

module.exports = {
    calculateStatistics,
    formatDateIndonesian,
    generateExcelExport,
    generatePdfExport,
    logExport
};
