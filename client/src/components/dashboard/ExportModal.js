import React, { useState } from "react";
import axios from "axios";
import "../../styles/components/ExportModal.css";

const ExportModal = ({ isOpen, onClose, filters }) => {
    const [exportFormat, setExportFormat] = useState("excel");
    const [isLoading, setIsLoading] = useState(false);

    const handleExport = async () => {
        setIsLoading(true);
        try {
            const params = new URLSearchParams({
                format: exportFormat,
                status: filters.status || "",
                kategori: filters.kategori || ""
            });

            const response = await axios.get(`/api/dashboard/export?${params}`, {
                responseType: exportFormat === "pdf" ? "blob" : "blob"
            });

            // Create blob and download
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement("a");
            link.href = url;
            link.setAttribute(
                "download",
                `laporan_export.${exportFormat === "excel" ? "xlsx" : "pdf"}`
            );
            document.body.appendChild(link);
            link.click();
            link.parentNode.removeChild(link);
        } catch (error) {
            console.error("Error exporting data:", error);
            alert("Gagal mengekspor data");
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="export-modal-overlay" onClick={onClose}>
            <div className="export-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>📥 Export Data Laporan</h2>
                    <button className="close-btn" onClick={onClose}>✕</button>
                </div>

                <div className="modal-content">
                    <div className="format-options">
                        <label>
                            <input
                                type="radio"
                                value="excel"
                                checked={exportFormat === "excel"}
                                onChange={(e) => setExportFormat(e.target.value)}
                            />
                            <span className="option-label">📊 Export ke Excel</span>
                            <span className="option-desc">Format XLSX - Mudah untuk analisis di spreadsheet</span>
                        </label>

                        <label>
                            <input
                                type="radio"
                                value="pdf"
                                checked={exportFormat === "pdf"}
                                onChange={(e) => setExportFormat(e.target.value)}
                            />
                            <span className="option-label">📄 Export ke PDF</span>
                            <span className="option-desc">Format PDF - Cocok untuk dokumentasi dan sharing</span>
                        </label>
                    </div>

                    <div className="filter-info">
                        <h3>Filter yang Diterapkan:</h3>
                        <ul>
                            {filters.status && <li>Status: {filters.status}</li>}
                            {filters.kategori && <li>Kategori: {filters.kategori}</li>}
                            {filters.dateFrom && <li>Dari: {filters.dateFrom}</li>}
                            {filters.dateTo && <li>Sampai: {filters.dateTo}</li>}
                            {!filters.status && !filters.kategori && <li>Semua data akan diexport</li>}
                        </ul>
                    </div>
                </div>

                <div className="modal-actions">
                    <button className="btn btn-secondary" onClick={onClose} disabled={isLoading}>
                        Batal
                    </button>
                    <button
                        className="btn btn-primary"
                        onClick={handleExport}
                        disabled={isLoading}
                    >
                        {isLoading ? "⏳ Mengexport..." : "✓ Export"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ExportModal;
