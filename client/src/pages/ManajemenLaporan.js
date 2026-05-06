import React, { useState, useEffect } from "react";
import { laporanAPI } from "../services/laporanService";
import "../styles/ManajemenLaporan.css";

const ManajemenLaporan = () => {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [kategoriError, setKategoriError] = useState(false);
    const [petugas, setPetugas] = useState([]);
    const [selectedPetugas, setSelectedPetugas] = useState({});
    const [assigningId, setAssigningId] = useState(null);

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
            setKategoriError(false);
        } catch (err) {
            setKategoriError(true);
        }
    };

    const fetchPetugas = async () => {
        try {
            const res = await fetch("http://localhost:5000/petugas");
            const data = await res.json();
            // Filter hanya petugas status aktif
            const aktivPetugas = (data.data || []).filter(p => p.status === "aktif");
            setPetugas(aktivPetugas);
        } catch (err) {
            console.error("Gagal fetch petugas:", err);
        }
    };

    useEffect(() => {
        fetchOptions();
        fetchPetugas();
    }, []);

    useEffect(() => {
        fetchLaporan();
    }, [filters]);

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
        const idPetugasSelected = selectedPetugas[idLaporan];
        if (!idPetugasSelected) {
            alert("Pilih petugas terlebih dahulu");
            return;
        }

        const konfirmasi = window.confirm("Assign laporan ke petugas ini?");
        if (!konfirmasi) return;

        setAssigningId(idLaporan);
        try {
            const res = await fetch(`http://localhost:5000/laporan/${idLaporan}/assign`, {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id_petugas: idPetugasSelected })
            });

            if (!res.ok) throw new Error("Gagal assign petugas");

            await fetchLaporan();
            setSelectedPetugas(prev => ({ ...prev, [idLaporan]: "" }));
        } catch (err) {
            alert("Gagal: " + (err.message || "Terjadi kesalahan"));
        } finally {
            setAssigningId(null);
        }
    };

    const handleUnassign = async (idLaporan) => {
        const konfirmasi = window.confirm("Hapus assign petugas dari laporan ini?");
        if (!konfirmasi) return;

        setAssigningId(idLaporan);
        try {
            const res = await fetch(`http://localhost:5000/laporan/${idLaporan}/unassign`, {
                method: "PUT"
            });

            if (!res.ok) throw new Error("Gagal hapus assign");

            await fetchLaporan();
        } catch (err) {
            alert("Gagal: " + (err.message || "Terjadi kesalahan"));
        } finally {
            setAssigningId(null);
        }
    };

    const getPetugasName = (idPetugas) => {
        const pet = petugas.find(p => p.id_petugas === idPetugas);
        return pet ? pet.nama : "Unknown";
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
            case "Valid": return "badge-success";
            case "Invalid": return "badge-danger";
            case "Diproses": return "badge-info";
            case "Selesai": return "badge-purple";
            default: return "badge-secondary";
        }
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
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {laporan.map(lap => (
                                    <tr key={lap.id_laporan} className="table-row">
                                        <td data-label="ID"><span className="table-id">#{lap.id_laporan}</span></td>
                                        <td data-label="Judul"><span className="table-title">{lap.judul}</span></td>
                                        <td data-label="Kategori">
                                            <span className="badge badge-info">{lap.kategori}</span>
                                        </td>
                                        <td data-label="Status">
                                            <span className={`badge ${getStatusClass(lap.status_laporan)}`}>
                                                {lap.status_laporan}
                                            </span>
                                        </td>
                                        <td data-label="Tanggal"><span className="table-date">{formatDate(lap.tanggal)}</span></td>
                                        <td data-label="Aksi">
                                            <div className="aksi-buttons">
                                                {lap.status_laporan !== "Valid" && lap.status_laporan !== "Invalid" && (
                                                    <>
                                                        <button
                                                            onClick={() => handleVerifikasi(lap.id_laporan, "Valid")}
                                                            disabled={actionLoading === lap.id_laporan}
                                                            className="btn-valid"
                                                        >
                                                            ✓ Valid
                                                        </button>
                                                        <button
                                                            onClick={() => handleVerifikasi(lap.id_laporan, "Invalid")}
                                                            disabled={actionLoading === lap.id_laporan}
                                                            className="btn-invalid"
                                                        >
                                                            ✗ Invalid
                                                        </button>
                                                    </>
                                                )}
                                                {lap.status_laporan === "Valid" && (
                                                    <>
                                                        {lap.id_petugas ? (
                                                            <div className="assigned-petugas">
                                                                <span className="badge badge-assigned">
                                                                    👤 {getPetugasName(lap.id_petugas)}
                                                                </span>
                                                                <button
                                                                    onClick={() => handleUnassign(lap.id_laporan)}
                                                                    disabled={assigningId === lap.id_laporan}
                                                                    className="btn-change"
                                                                >
                                                                    Ganti
                                                                </button>
                                                            </div>
                                                        ) : (
                                                            <div className="assign-section">
                                                                <select
                                                                    value={selectedPetugas[lap.id_laporan] || ""}
                                                                    onChange={(e) => setSelectedPetugas(prev => ({
                                                                        ...prev,
                                                                        [lap.id_laporan]: e.target.value
                                                                    }))}
                                                                    className="dropdown-petugas"
                                                                >
                                                                    <option value="">Pilih Petugas...</option>
                                                                    {petugas.map(pet => (
                                                                        <option key={pet.id_petugas} value={pet.id_petugas}>
                                                                            {pet.nama} ({pet.bidang})
                                                                        </option>
                                                                    ))}
                                                                </select>
                                                                <button
                                                                    onClick={() => handleAssign(lap.id_laporan)}
                                                                    disabled={assigningId === lap.id_laporan || !selectedPetugas[lap.id_laporan]}
                                                                    className="btn-assign"
                                                                >
                                                                    Assign
                                                                </button>
                                                            </div>
                                                        )}
                                                    </>
                                                )}
                                                {lap.status_laporan === "Invalid" && (
                                                    <span className="status-final">❌ Ditolak</span>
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
