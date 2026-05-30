import React, { useState, useEffect } from "react";
import { laporanAPI } from "../services/laporanService";
import "../styles/ManajemenLaporan.css";

const ManajemenLaporan = () => {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [kategoriError, setKategoriError] = useState(false);
    const [petugasList, setPetugasList] = useState([]);
    const [selectedPetugas, setSelectedPetugas] = useState({});

    const [filters, setFilters] = useState({
    search: "",
    status: "semua",  // ← ganti jadi semua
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
            setKategoriError(false);
        } catch (err) {
            setKategoriError(true);
        }
    };

    const fetchPetugas = async () => {
        try {
            const res = await fetch("http://localhost:5000/petugas");
            const data = await res.json();
            setPetugasList(data.data || []);
        } catch (err) {
            setPetugasList([]);
        }
    };

    useEffect(() => {
        fetchOptions();
        fetchPetugas();
    }, []);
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

    const handleAssign = async (idLaporan) => {
        const idPetugas = selectedPetugas[idLaporan];
        if (!idPetugas) {
            alert("Pilih petugas terlebih dahulu!");
            return;
        }

        try {
            const res = await fetch(`http://localhost:5000/laporan/${idLaporan}/assign`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id_petugas: idPetugas })
            });
            const data = await res.json();
            if (data.success) {
                await fetchLaporan();
                setSelectedPetugas(prev => ({ ...prev, [idLaporan]: "" }));
            } else {
                alert(data.message || "Gagal assign petugas");
            }
        } catch (err) {
            alert("Terjadi kesalahan saat assign petugas");
        }
    };

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    const handleResetFilter = () => {
    setFilters({ search: "", status: "semua", kategori: "semua" });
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

    const getNamaPetugas = (idPetugas) => {
        const petugas = petugasList.find(p => p.id_petugas === idPetugas);
        return petugas ? petugas.nama : "Petugas #" + idPetugas;
    };

    return (
        <div className="manajemen-laporan">
            <div className="laporan-header">
                <h1>Panel Manajemen Laporan</h1>
                <p>Verifikasi antrean laporan dan assign ke petugas.</p>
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
                                    <th>Petugas</th>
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
                                        <td data-label="Tanggal">
                                            <span className="table-date">{formatDate(lap.tanggal)}</span>
                                        </td>
                                        <td data-label="Petugas">
                                            {lap.id_petugas ? (
                                                <span className="badge-petugas">
                                                    👤 {getNamaPetugas(lap.id_petugas)}
                                                </span>
                                            ) : (
                                                <span className="text-unassigned">Belum diassign</span>
                                            )}
                                        </td>
                                        <td data-label="Aksi">
                                            <div className="aksi-wrapper">
                                                {lap.status_laporan === "Menunggu" ? (
                                                    <div className="aksi-buttons">
                                                        <button
                                                            className="btn-valid"
                                                            onClick={() => handleVerifikasi(lap.id_laporan, "Valid")}
                                                            disabled={actionLoading === lap.id_laporan}
                                                            aria-label={`Tandai laporan ${lap.judul} sebagai Valid`}
                                                        >
                                                            {actionLoading === lap.id_laporan ? "⏳" : "✓ Valid"}
                                                        </button>
                                                        <button
                                                            className="btn-invalid"
                                                            onClick={() => handleVerifikasi(lap.id_laporan, "Invalid")}
                                                            disabled={actionLoading === lap.id_laporan}
                                                            aria-label={`Tandai laporan ${lap.judul} sebagai Invalid`}
                                                        >
                                                            {actionLoading === lap.id_laporan ? "⏳" : "✗ Invalid"}
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <span className="status-final">
                                                        {lap.status_laporan === "Invalid" ? "❌ Ditolak" : ""}
                                                    </span>
                                                )}
                                                {(lap.status_laporan === "Valid" || lap.status_laporan === "Diproses") && (
                                                    <div className="assign-section">
                                                        <select
                                                            className="assign-select"
                                                            value={selectedPetugas[lap.id_laporan] || ""}
                                                            onChange={(e) => setSelectedPetugas(prev => ({
                                                                ...prev,
                                                                [lap.id_laporan]: e.target.value
                                                            }))}
                                                        >
                                                            <option value="">
                                                                {lap.id_petugas ? "Ganti Petugas..." : "Pilih Petugas..."}
                                                            </option>
                                                            {petugasList
                                                                .filter(p => p.status === "aktif")
                                                                .map(p => (
                                                                    <option key={p.id_petugas} value={p.id_petugas}>
                                                                        {p.nama}
                                                                    </option>
                                                                ))
                                                            }
                                                        </select>
                                                        <button
                                                            className={lap.id_petugas ? "btn-ganti" : "btn-assign"}
                                                            onClick={() => handleAssign(lap.id_laporan)}
                                                        >
                                                            {lap.id_petugas ? "Ganti" : "Assign"}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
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