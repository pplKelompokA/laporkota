import React, { useState, useCallback } from "react";
import "../../styles/components/FilterPanel.css";

const FilterPanel = ({ onFilterChange }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [filters, setFilters] = useState({
        status: "",
        kategori: "",
        dateFrom: "",
        dateTo: "",
        trendPeriod: "daily"
    });

    const statusOptions = [
        { value: "", label: "Semua Status" },
        { value: "menunggu", label: "Menunggu" },
        { value: "diverifikasi", label: "Diverifikasi" },
        { value: "diproses", label: "Diproses" },
        { value: "selesai", label: "Selesai" },
        { value: "ditolak", label: "Ditolak" }
    ];

    const trendPeriodOptions = [
        { value: "daily", label: "Harian" },
        { value: "weekly", label: "Mingguan" },
        { value: "monthly", label: "Bulanan" }
    ];

    const handleFilterChange = useCallback((field, value) => {
        const newFilters = { ...filters, [field]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    }, [filters, onFilterChange]);

    const handleReset = useCallback(() => {
        const resetFilters = {
            status: "",
            kategori: "",
            dateFrom: "",
            dateTo: "",
            trendPeriod: "daily"
        };
        setFilters(resetFilters);
        onFilterChange(resetFilters);
    }, [onFilterChange]);

    return (
        <div className={`filter-panel ${isExpanded ? "expanded" : "collapsed"}`}>
            <div className="filter-header" onClick={() => setIsExpanded(!isExpanded)}>
                <span className="filter-title">🔍 Filter & Analisis</span>
                <span className="filter-toggle">
                    {isExpanded ? "▼" : "▶"}
                </span>
            </div>

            {isExpanded && (
                <div className="filter-content">
                    <div className="filter-row">
                        <div className="filter-group">
                            <label>Status</label>
                            <select
                                value={filters.status}
                                onChange={(e) => handleFilterChange("status", e.target.value)}
                            >
                                {statusOptions.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>Periode Tren</label>
                            <select
                                value={filters.trendPeriod}
                                onChange={(e) => handleFilterChange("trendPeriod", e.target.value)}
                            >
                                {trendPeriodOptions.map(option => (
                                    <option key={option.value} value={option.value}>
                                        {option.label}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="filter-row">
                        <div className="filter-group">
                            <label>Dari Tanggal</label>
                            <input
                                type="date"
                                value={filters.dateFrom}
                                onChange={(e) => handleFilterChange("dateFrom", e.target.value)}
                            />
                        </div>

                        <div className="filter-group">
                            <label>Sampai Tanggal</label>
                            <input
                                type="date"
                                value={filters.dateTo}
                                onChange={(e) => handleFilterChange("dateTo", e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="filter-actions">
                        <button className="btn-reset" onClick={handleReset}>
                            🔄 Reset Filter
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FilterPanel;
