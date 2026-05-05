import React, { useState, useEffect } from "react";
import { laporanAPI } from "../services/laporanService";
import "../styles/ManajemenLaporan.css";

const ManajemenLaporan = () => {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [kategoriError, setKategoriError] = useState(false); // Tambahan

    const [filters, setFilters] = useState({
        search: "",
        status: "Menunggu",
        kategori: "semua"
    });

    const [kategoriOptions, setKategoriOptions] = useState([]);

    const fetchLaporan = async () => {
        try {
            setLoading(true);
            setError(null);
            const params = {};
            if (filters.search) params.search = filters.search;
            if (filters.status !== "semua") params.status = filters.status;
            if (filters.kategori !== "semua") params.kategori = filters.kategori;

            const data = await laporanAPI.getAll(params);
            setLaporan(Array.isArray(data) ? data : data.data || []);
        } catch (err) {
            setError(err.message || "Gagal mengambil data");
        } finally {
            setLoading(false);
        }
    };

    const fetchOptions = async () => {
        try {
            const res = await fetch("http://localhost:5000/laporan/options/kategori");
            const data = await res.json();
            setKategoriOptions(data.data || []);
            setKategoriError(false); // reset kalau berhasil
        } catch (err) {
            // Ganti console.error dengan state, lebih proper
            setKategoriError(true);
        }
    };

    useEffect(() => { fetchOptions(); }, []);
    useEffect(() => { fetchLaporan(); }, [filters]);

    const handleVerifikasi = async (idLaporan, statusBaru) => {
        const konfirmasi = window.confirm(
            `Tandai laporan ini sebagai "${statusBaru}"?`
        );
        if (!konfirmasi) return;

        setActionLoading(idLaporan);
        try {
            await laporanAPI.updateStatus(idLaporan, statusBaru);
            await fetchLaporan();
        } catch (err) {
            alert("Gagal mengubah status: " + (err.message || "Terjadi kesalahan"));
        } finally {
            setActionLoading(null);
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleResetFilter = () => {
        setFilters({ search: "", status: "Menunggu", kategori: "semua" });
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString("id-ID", {
            year: "numeric", month: "short", day: "numeric"
        });
    };

    const getStatusClass = (status) => {
        switch (status) {
            case "Menunggu": return "badge-warning";
            case "Valid":    return "badge-success";
            case "Invalid":  return "badge-danger";
            case "Diproses": return "badge-info";
            case "Selesai":  return "badge-purple";
            default:         return "badge-secondary";
        }
    };

    return (
        <div className="manajemen-laporan">
            <div className="laporan-header">
                <h1>Panel Manajemen Laporan</h1>
                <p>Verifikasi antrean laporan yang masuk dengan menandai Valid atau Invalid.</p>
            </div>

            <div className="filter-section">
                <div className="filter-container">
                    <div className="filter-group">
                        <label>🔍 Cari Judul</label>
                        <input
                            type="text"
                            name="search"
                            value={filters.search}
                            onChange={handleFilterChange}
                            placeholder="Masukkan judul laporan..."
                            className="filter-input"
                        />
                    </div>
                    <div className="filter-group">
                        <label>📊 Status</label>
                        <select name="status" value={filters.status} onChange={handleFilterChange} className="filter-select">
                            <option value="semua">Semua Status</option>
                            <option value="Menunggu">Menunggu</option>
                            <option value="Valid">Valid</option>
                            <option value="Invalid">Invalid</option>
                            <option value="Diproses">Diproses</option>
                            <option value="Selesai">Selesai</option>
                        </select>
                    </div>
                    <div className="filter-group">
                        <label>📁 Kategori</label>
                        <select name="kategori" value={filters.kategori} onChange={handleFilterChange} className="filter-select">
                            <option value="semua">Semua Kategori</option>
                            {/* Tambahan: info kalau kategori gagal dimuat */}
                            {kategoriError ? (
                                <option disabled>Gagal memuat kategori</option>
                            ) : (
                                kategoriOptions.map(kat => (
                                    <option key={kat} value={kat}>{kat}</option>
                                ))
                            )}
                        </select>
                    </div>
                    <div className="filter-actions">
                        <button onClick={handleResetFilter} className="btn-reset">🔄 Reset</button>
                    </div>
                </div>
            </div>

            <div className="result-summary">
                <p>Menampilkan <strong>{laporan.length}</strong> laporan</p>
            </div>

            <div className="table-section">
                {loading ? (
                    <div className="loading-state"><p>⏳ Memuat data...</p></div>
                ) : error ? (
                    <div className="error-state">
                        <p>❌ {error}</p>
                        <button onClick={fetchLaporan} className="btn-retry">Coba Lagi</button>
                    </div>
                ) : laporan.length === 0 ? (
                    <div className="empty-state"><p>📭 Tidak ada laporan yang sesuai filter.</p></div>
                ) : (
                    <div className="table-wrapper">
                        <table className="laporan-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Judul</th>
                                    <th>Kategori</th>
                                    <th>Status</th>
                                    <th>Tanggal</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {laporan.map(lap => (
                                    <tr key={lap.id_laporan} className="table-row">
                                        <td data-label="ID"><span className="table-id">#{lap.id_laporan}</span></td>
                                        <td data-label="Judul"><span className="table-title">{lap.judul}</span></td>
                                        <td data-label="Kategori"><span className="badge badge-secondary">{lap.kategori}</span></td>
                                        <td data-label="Status">
                                            <span className={`badge ${getStatusClass(lap.status_laporan)}`}>
                                                {lap.status_laporan}
                                            </span>
                                        </td>
                                        <td data-label="Tanggal"><span className="table-date">{formatDate(lap.tanggal)}</span></td>
                                        <td data-label="Aksi">
                                            {lap.status_laporan === "Menunggu" ? (
                                                <div className="aksi-buttons">
                                                    <button
                                                        className="btn-valid"
                                                        onClick={() => handleVerifikasi(lap.id_laporan, "Valid")}
                                                        disabled={actionLoading === lap.id_laporan}
                                                    >
                                                        {actionLoading === lap.id_laporan ? "..." : "✓ Valid"}
                                                    </button>
                                                    <button
                                                        className="btn-invalid"
                                                        onClick={() => handleVerifikasi(lap.id_laporan, "Invalid")}
                                                        disabled={actionLoading === lap.id_laporan}
                                                    >
                                                        {actionLoading === lap.id_laporan ? "..." : "✗ Invalid"}
                                                    </button>
                                                </div>
                                            ) : (
                                                <span className="status-final">—</span>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ManajemenLaporan;