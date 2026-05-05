import React, { useState, useEffect } from "react";
import "../styles/ManajemenLaporan.css";

const ManajemenLaporan = () => {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Filter state
    const [filters, setFilters] = useState({
        search: "",
        status: "semua",
        kategori: "semua"
    });

    const [statusOptions, setStatusOptions] = useState([]);
    const [kategoriOptions, setKategoriOptions] = useState([]);

    // Fetch data laporan
    const fetchLaporan = async () => {
        try {
            setLoading(true);
            setError(null);

            const params = new URLSearchParams();
            if (filters.search) params.append("search", filters.search);
            if (filters.status) params.append("status", filters.status);
            if (filters.kategori) params.append("kategori", filters.kategori);

            const response = await fetch(`http://localhost:5001/api/laporan?${params}`);

            if (!response.ok) {
                throw new Error("Gagal mengambil data laporan");
            }

            const data = await response.json();
            setLaporan(data.data || []);
        } catch (err) {
            setError(err.message);
            console.error("Error:", err);
        } finally {
            setLoading(false);
        }
    };

    // Fetch options
    const fetchOptions = async () => {
        try {
            const [statusRes, kategoriRes] = await Promise.all([
                fetch("http://localhost:5001/api/laporan/options/status"),
                fetch("http://localhost:5001/api/laporan/options/kategori")
            ]);

            const statusData = await statusRes.json();
            const kategoriData = await kategoriRes.json();

            setStatusOptions(statusData.data || []);
            setKategoriOptions(kategoriData.data || []);
        } catch (err) {
            console.error("Error fetching options:", err);
        }
    };

    // Initial load
    useEffect(() => {
        fetchOptions();
    }, []);

    // Load data ketika filter berubah
    useEffect(() => {
        fetchLaporan();
    }, [filters]);

    // Handle filter change
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Handle reset filter
    const handleResetFilter = () => {
        setFilters({
            search: "",
            status: "semua",
            kategori: "semua"
        });
    };

    // Format date
    const formatDate = (dateString) => {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString('id-ID', options);
    };

    // Get status badge color
    const getStatusColor = (status) => {
        switch (status) {
            case 'Pending':
                return 'badge-warning';
            case 'Valid':
                return 'badge-success';
            case 'Invalid':
                return 'badge-danger';
            default:
                return 'badge-secondary';
        }
    };

    // Get kategori color
    const getKategoriColor = (kategori) => {
        const colors = {
            'Infrastruktur': 'badge-info',
            'Fasilitas Umum': 'badge-primary',
            'Lingkungan': 'badge-success'
        };
        return colors[kategori] || 'badge-secondary';
    };

    return (
        <div className="manajemen-laporan">
            {/* Header */}
            <div className="laporan-header">
                <div className="header-content">
                    <h1>Manajemen Laporan</h1>
                    <p>Kelola dan filter semua laporan dari masyarakat</p>
                </div>
            </div>

            {/* Filter Section */}
            <div className="filter-section">
                <div className="filter-container">
                    <div className="filter-group">
                        <label htmlFor="search">🔍 Cari Judul:</label>
                        <input
                            type="text"
                            id="search"
                            name="search"
                            value={filters.search}
                            onChange={handleFilterChange}
                            placeholder="Masukkan judul laporan..."
                            className="filter-input search-input"
                        />
                    </div>

                    <div className="filter-group">
                        <label htmlFor="status">📊 Status:</label>
                        <select
                            id="status"
                            name="status"
                            value={filters.status}
                            onChange={handleFilterChange}
                            className="filter-select"
                        >
                            <option value="semua">Semua Status</option>
                            {statusOptions.map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-group">
                        <label htmlFor="kategori">📁 Kategori:</label>
                        <select
                            id="kategori"
                            name="kategori"
                            value={filters.kategori}
                            onChange={handleFilterChange}
                            className="filter-select"
                        >
                            <option value="semua">Semua Kategori</option>
                            {kategoriOptions.map(kat => (
                                <option key={kat} value={kat}>{kat}</option>
                            ))}
                        </select>
                    </div>

                    <div className="filter-actions">
                        <button
                            onClick={handleResetFilter}
                            className="btn btn-secondary"
                        >
                            🔄 Reset Filter
                        </button>
                    </div>
                </div>
            </div>

            {/* Result Summary */}
            <div className="result-summary">
                <p>Menampilkan <strong>{laporan.length}</strong> laporan</p>
            </div>

            {/* Table Section */}
            <div className="table-section">
                {loading ? (
                    <div className="loading-state">
                        <p>⏳ Memuat data...</p>
                    </div>
                ) : error ? (
                    <div className="error-state">
                        <p>❌ Error: {error}</p>
                        <button
                            onClick={fetchLaporan}
                            className="btn btn-primary"
                        >
                            Coba Lagi
                        </button>
                    </div>
                ) : laporan.length === 0 ? (
                    <div className="empty-state">
                        <p>📭 Tidak ada laporan yang sesuai dengan filter</p>
                    </div>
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
                                </tr>
                            </thead>
                            <tbody>
                                {laporan.map(lap => (
                                    <tr key={lap.id} className="table-row">
                                        <td data-label="ID">
                                            <span className="table-id">#{lap.id}</span>
                                        </td>
                                        <td data-label="Judul">
                                            <span className="table-title">{lap.judul}</span>
                                        </td>
                                        <td data-label="Kategori">
                                            <span className={`badge ${getKategoriColor(lap.kategori)}`}>
                                                {lap.kategori}
                                            </span>
                                        </td>
                                        <td data-label="Status">
                                            <span className={`badge ${getStatusColor(lap.status)}`}>
                                                {lap.status}
                                            </span>
                                        </td>
                                        <td data-label="Tanggal">
                                            <span className="table-date">{formatDate(lap.tanggal)}</span>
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
