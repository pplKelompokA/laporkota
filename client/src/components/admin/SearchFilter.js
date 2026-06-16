import React, { useState, useEffect } from "react";
import { useKategori } from '../../hooks/useAPI';
import '../../styles/SearchFilter.css';

const SearchFilter = ({ onFilter, onSearch }) => {
    const { data: kategori } = useKategori();
    const [searchTerm, setSearchTerm] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("");

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);
        onSearch(value);
    };

    const handleStatusFilter = (e) => {
        const value = e.target.value;
        setStatusFilter(value);
        onFilter({ status: value, kategori: categoryFilter });
    };

    const handleCategoryFilter = (e) => {
        const value = e.target.value;
        setCategoryFilter(value);
        onFilter({ status: statusFilter, kategori: value });
    };

    const handleReset = () => {
        setSearchTerm("");
        setStatusFilter("");
        setCategoryFilter("");
        onFilter({ status: "", kategori: "" });
        onSearch("");
    };

    return (
        <div className="search-filter-container card">
            <div className="filter-group">
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Cari laporan..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="search-input"
                    />
                    <span className="search-icon">🔍</span>
                </div>

                <select
                    value={statusFilter}
                    onChange={handleStatusFilter}
                    className="filter-select"
                >
                    <option value="">Semua Status</option>
                    <option value="menunggu">Menunggu Verifikasi</option>
                    <option value="diproses">Sedang Diproses</option>
                    <option value="selesai">Selesai</option>
                </select>

                <select
                    value={categoryFilter}
                    onChange={handleCategoryFilter}
                    className="filter-select"
                >
                    <option value="">Semua Kategori</option>
                    {kategori.map((cat) => (
                        <option key={cat.id_kategori} value={cat.id_kategori}>
                            {cat.nama_kategori}
                        </option>
                    ))}
                </select>

                <button onClick={handleReset} className="btn btn-secondary btn-small">
                    Reset Filter
                </button>
            </div>
        </div>
    );
};

export default SearchFilter;
