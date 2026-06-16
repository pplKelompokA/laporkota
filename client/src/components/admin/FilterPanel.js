import React, { useState, useCallback } from "react";
import "../../styles/components/FilterPanel.css";

const FilterPanel = ({ onFilterChange, onTerapkan, onReset }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const [filters, setFilters] = useState({
        status: "semua",
        trendPeriod: "bulanan",
        dariTanggal: "",
        sampaiTanggal: ""
    });

    const handleFilterChange = useCallback((field, value) => {
        const newFilters = { ...filters, [field]: value };
        setFilters(newFilters);
        onFilterChange(newFilters);
    }, [filters, onFilterChange]);

    const handleReset = useCallback(() => {
        const resetFilters = {
            status: "semua",
            trendPeriod: "bulanan",
            dariTanggal: "",
            sampaiTanggal: ""
        };
        setFilters(resetFilters);
        onFilterChange(resetFilters);
        onReset();
    }, [onFilterChange, onReset]);

    const handleTerapkan = () => {
        onTerapkan();
    };

    return (
        <div className={`filter-panel ${isExpanded ? "expanded" : "collapsed"}`}>
            <div className="filter-header" onClick={() => setIsExpanded(!isExpanded)}>
                <span className="filter-title">🔍 Filter & Analisis</span>
                <span className="filter-toggle">{isExpanded ? "▼" : "▶"}</span>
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
                                <option value="semua">Semua Status</option>
                                <option value="Menunggu">Menunggu</option>
                                <option value="Diproses">Diproses</option>
                                <option value="Selesai">Selesai</option>
                                <option value="Ditolak">Ditolak</option>
                            </select>
                        </div>

                        <div className="filter-group">
                            <label>Periode Tren</label>
                            <select
                                value={filters.trendPeriod}
                                onChange={(e) => handleFilterChange("trendPeriod", e.target.value)}
                            >
                                <option value="bulanan">Bulanan</option>
                                <option value="harian">Harian</option>
                            </select>
                        </div>

                    </div>

                    <div className="filter-row">

                        <div className="filter-group">
                            <label>Dari Tanggal</label>
                            <input
                                type="date"
                                value={filters.dariTanggal}
                                onChange={(e) => handleFilterChange("dariTanggal", e.target.value)}
                            />
                        </div>

                        <div className="filter-group">
                            <label>Sampai Tanggal</label>
                            <input
                                type="date"
                                value={filters.sampaiTanggal}
                                onChange={(e) => handleFilterChange("sampaiTanggal", e.target.value)}
                            />
                        </div>

                    </div>

                    {/* ✅ Tombol Terapkan & Reset */}
                    <div className="filter-actions">
                        <button
                            onClick={handleTerapkan}
                            style={{
                                padding: '8px 20px',
                                background: '#3b82f6',
                                color: 'white',
                                border: 'none',
                                borderRadius: 8,
                                cursor: 'pointer',
                                fontWeight: 600,
                                fontSize: 14,
                                marginRight: 8
                            }}
                        >
                            ✅ Terapkan Filter
                        </button>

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