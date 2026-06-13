import React, { useState, useEffect } from "react";
import { laporanAPI, petugasAPI } from "../services/laporanService";
import { toast } from "react-toastify";
import "../styles/ManajemenLaporan.css";

const ManajemenLaporan = () => {
    const [laporan, setLaporan] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);
    const [kategoriError, setKategoriError] = useState(false);
    const [petugasList, setPetugasList] = useState([]);

    // Dropdown filters options states
    const [kategoriOptions, setKategoriOptions] = useState([]);
    const [statusOptions, setStatusOptions] = useState([]);

    // Modal Assignment States
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [selectedLaporanForAssign, setSelectedLaporanForAssign] = useState(null);
    const [tempSelectedPetugasId, setTempSelectedPetugasId] = useState("");

    // Modal Verification (Valid/Invalid) States
    const [showVerifyModal, setShowVerifyModal] = useState(false);
    const [verifyLaporan, setVerifyLaporan] = useState(null);
    const [verifyStatus, setVerifyStatus] = useState("");
    const [rejectionReason, setRejectionReason] = useState("");
    const [exportDropdownOpen, setExportDropdownOpen] = useState(false);
    const [exporting, setExporting] = useState(false);

    const [filters, setFilters] = useState({
        search: "",
        status: "semua",
        kategori: "semua"
    });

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
            const categories = await laporanAPI.getKategoriOptions();
            setKategoriOptions(Array.isArray(categories) ? categories : categories.data || []);
            setKategoriError(false);
        } catch (err) {
            console.error("Gagal memuat opsi kategori:", err);
            setKategoriError(true);
        }

        try {
            const statuses = await laporanAPI.getStatusOptions();
            setStatusOptions(Array.isArray(statuses) ? statuses : statuses.data || []);
        } catch (err) {
            console.error("Gagal memuat opsi status:", err);
            setStatusOptions(["menunggu", "valid", "invalid", "diproses", "selesai"]);
        }
    };

    const fetchPetugas = async () => {
        try {
            const data = await petugasAPI.getAll();
            const list = Array.isArray(data) ? data : data.data || [];
            setPetugasList(list);
        } catch (err) {
            setPetugasList([]);
        }
    };

    useEffect(() => {
        fetchOptions();
        fetchPetugas();
    }, []);

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (exportDropdownOpen && !e.target.closest('[data-export-container]')) {
                setExportDropdownOpen(false);
            }
        };
        if (exportDropdownOpen) {
            document.addEventListener('click', handleClickOutside);
            return () => document.removeEventListener('click', handleClickOutside);
        }
    }, [exportDropdownOpen]);

    const handleExport = async (format) => {
        if (!['excel', 'pdf'].includes(format)) return;

        setExporting(true);
        setExportDropdownOpen(false);

        const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000';

        try {
            const params = new URLSearchParams();
            if (filters.status && filters.status !== 'semua') {
                params.append('status', filters.status);
            }
            if (filters.kategori && filters.kategori !== 'semua') {
                params.append('kategori', filters.kategori);
            }
            if (filters.search) {
                params.append('keyword', filters.search);
            }

            const qs = params.toString();
            const url = `${API_BASE_URL}/api/export/${format}${qs ? '?' + qs : ''}`;
            console.log('Ekspor data:', url);

            const headers = {};
            const token = localStorage.getItem('token');
            if (token) {
                headers['Authorization'] = `Bearer ${token}`;
            }

            const response = await fetch(url, { headers });
            if (!response.ok) {
                throw new Error(`Ekspor gagal dengan kode status: ${response.status}`);
            }

            const blob = await response.blob();
            const downloadUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = downloadUrl;
            
            const timestamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
            const ext = format === 'excel' ? 'xlsx' : 'pdf';
            link.download = `laporkota_laporan_${timestamp}.${ext}`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(downloadUrl);
            toast.success(`Berhasil mengekspor data ke ${format === 'excel' ? 'Excel' : 'PDF'}!`);
        } catch (err) {
            console.error('Ekspor gagal:', err);
            toast.error(`❌ Gagal mengekspor data: ${err.message}`);
        } finally {
            setExporting(false);
        }
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
    useEffect(() => { fetchLaporan(); }, [filters]);

    const handleOpenVerifyModal = (lap, status) => {
        setVerifyLaporan(lap);
        setVerifyStatus(status);
        setRejectionReason("");
        setShowVerifyModal(true);
    };

    const handleCloseVerifyModal = () => {
        setShowVerifyModal(false);
        setVerifyLaporan(null);
        setVerifyStatus("");
        setRejectionReason("");
    };

    const handleConfirmVerify = async () => {
        if (!verifyLaporan || !verifyStatus) return;

        if (verifyStatus === "invalid" && !rejectionReason.trim()) {
            toast.warning("Silakan masukkan alasan penolakan!");
            return;
        }

        setActionLoading(verifyLaporan.id_laporan);
        try {
            await laporanAPI.updateStatus(
                verifyLaporan.id_laporan,
                verifyStatus,
                verifyStatus === "invalid" ? rejectionReason.trim() : null
            );

            // Update status locally in table without reload
            setLaporan(prev =>
                prev.map(item =>
                    item.id_laporan === verifyLaporan.id_laporan
                        ? { ...item, status_laporan: verifyStatus, status: verifyStatus, alasan_pembatalan: verifyStatus === "invalid" ? rejectionReason.trim() : null }
                        : item
                )
            );

            toast.success(`Laporan berhasil ditandai sebagai ${verifyStatus}!`);
            handleCloseVerifyModal();
        } catch (err) {
            toast.error("Gagal mengubah status: " + (err.message || "Terjadi kesalahan"));
        } finally {
            setActionLoading(null);
        }
    };

    const handleOpenAssignModal = (lap) => {
        setSelectedLaporanForAssign(lap);
        setTempSelectedPetugasId(lap.id_petugas || "");
        setShowAssignModal(true);
    };

    const handleCloseAssignModal = () => {
        setShowAssignModal(false);
        setSelectedLaporanForAssign(null);
        setTempSelectedPetugasId("");
    };

    const handleSaveAssign = async () => {
        if (!selectedLaporanForAssign) return;
        if (!tempSelectedPetugasId) {
            toast.warning("Silakan pilih petugas terlebih dahulu!");
            return;
        }

        try {
            const data = await laporanAPI.assignPetugas(selectedLaporanForAssign.id_laporan, tempSelectedPetugasId);
            if (data.success || data) {
                // Update local list directly without reload
                const assignedPetugas = petugasList.find(p => String(p.id_petugas) === String(tempSelectedPetugasId));
                setLaporan(prev =>
                    prev.map(item =>
                        item.id_laporan === selectedLaporanForAssign.id_laporan
                            ? { ...item, id_petugas: tempSelectedPetugasId, status_laporan: "diproses", status: "diproses", nama_petugas: assignedPetugas ? assignedPetugas.nama : "" }
                            : item
                    )
                );
                toast.success("Petugas berhasil ditugaskan!");
                handleCloseAssignModal();
            } else {
                toast.error(data.message || "Gagal assign petugas");
            }
        } catch (err) {
            toast.error(err.message || "Terjadi kesalahan saat assign petugas");
        }
    };

    const handleUnassign = async () => {
        if (!selectedLaporanForAssign) return;
        const konfirmasi = window.confirm("Apakah Anda yakin ingin melepas petugas dari laporan ini? Status laporan akan kembali menjadi 'menunggu'.");
        if (!konfirmasi) return;

        try {
            const data = await laporanAPI.unassignPetugas(selectedLaporanForAssign.id_laporan);
            if (data.success || data) {
                // Update local list directly without reload
                setLaporan(prev =>
                    prev.map(item =>
                        item.id_laporan === selectedLaporanForAssign.id_laporan
                            ? { ...item, id_petugas: null, status_laporan: "menunggu", status: "menunggu", nama_petugas: null }
                            : item
                    )
                );
                toast.success("Petugas berhasil dilepas!");
                handleCloseAssignModal();
            } else {
                toast.error(data.message || "Gagal melepas petugas");
            }
        } catch (err) {
            toast.error(err.message || "Terjadi kesalahan saat melepas petugas");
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
        if (!dateString) return "-";
        const date = new Date(dateString);
        if (isNaN(date.getTime())) return "-";
        return date.toLocaleDateString("id-ID", {
            year: "numeric", month: "short", day: "numeric"
        });
    };

    const getStatusClass = (status) => {
        const s = (status || "").toLowerCase();
        switch (s) {
            case "menunggu": return "badge-warning";
            case "valid":    return "badge-success";
            case "invalid":  return "badge-danger";
            case "diproses": return "badge-info";
            case "selesai":  return "badge-purple";
            default:         return "badge-secondary";
        }
    };

    const getNamaPetugas = (idPetugas) => {
        const petugas = petugasList.find(p => String(p.id_petugas) === String(idPetugas));
        return petugas ? petugas.nama : "Petugas #" + idPetugas;
    };

    return (
        <div className="manajemen-laporan">
            <div className="laporan-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                    <h1>Manajemen Laporan</h1>
                    <p>Verifikasi laporan masuk, filter antrean, dan assign petugas.</p>
                </div>
                
                {/* Export Dropdown */}
                <div style={{ position: 'relative', display: 'inline-block' }} data-export-container="true">
                    <button
                        onClick={() => setExportDropdownOpen(!exportDropdownOpen)}
                        disabled={exporting || laporan.length === 0}
                        title={laporan.length === 0 ? "Tidak ada data untuk di-export" : "Klik untuk memilih format ekspor"}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '9px 16px',
                            background: exporting || laporan.length === 0 ? '#e2e8f0' : '#10b981',
                            color: exporting || laporan.length === 0 ? '#94a3b8' : 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: exporting || laporan.length === 0 ? 'not-allowed' : 'pointer',
                            fontWeight: 600,
                            fontSize: '13.5px',
                            transition: 'all 0.2s ease-in-out'
                        }}
                    >
                        <svg width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3 16.5v2.25A2.25 2.25 0 005.25 21h13.5A2.25 2.25 0 0021 18.75V16.5M16.5 12L12 16.5m0 0L7.5 12m4.5 4.5V3" />
                        </svg>
                        {exporting ? 'Mengunduh...' : 'Unduh Laporan'}
                    </button>

                    {exportDropdownOpen && !exporting && laporan.length > 0 && (
                        <div style={{
                            position: 'absolute',
                            top: 'calc(100% + 8px)',
                            right: 0,
                            background: 'white',
                            border: '1px solid #e2e8f0',
                            borderRadius: '8px',
                            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
                            zIndex: 1000,
                            minWidth: '190px',
                            overflow: 'hidden'
                        }}>
                            <button
                                onClick={() => handleExport('excel')}
                                style={{
                                    display: 'block',
                                    width: '100%',
                                    padding: '11px 14px',
                                    border: 'none',
                                    background: 'white',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#334155',
                                    transition: 'all 0.15s ease'
                                }}
                                onMouseEnter={e => {
                                    e.target.style.background = '#f0fdf4';
                                    e.target.style.color = '#16a34a';
                                }}
                                onMouseLeave={e => {
                                    e.target.style.background = 'white';
                                    e.target.style.color = '#334155';
                                }}
                            >
                                🟢 Ekspor ke Excel (.xlsx)
                            </button>
                            <button
                                onClick={() => handleExport('pdf')}
                                style={{
                                    display: 'block',
                                    width: '100%',
                                    padding: '11px 14px',
                                    border: 'none',
                                    background: 'white',
                                    textAlign: 'left',
                                    cursor: 'pointer',
                                    fontSize: '13px',
                                    fontWeight: 500,
                                    color: '#334155',
                                    transition: 'all 0.15s ease',
                                    borderTop: '1px solid #f1f5f9'
                                }}
                                onMouseEnter={e => {
                                    e.target.style.background = '#fef2f2';
                                    e.target.style.color = '#dc2626';
                                }}
                                onMouseLeave={e => {
                                    e.target.style.background = 'white';
                                    e.target.style.color = '#334155';
                                }}
                            >
                                🔴 Ekspor ke PDF (.pdf)
                            </button>
                        </div>
                    )}
                </div>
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
                            {statusOptions.map(st => (
                                <option key={st} value={st}>{st.charAt(0).toUpperCase() + st.slice(1)}</option>
                            ))}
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
                                            <span className="table-date">{formatDate(lap.tanggal || lap.tanggal_laporan)}</span>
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
                                                {(() => {
                                                    const s = (lap.status_laporan || "").toLowerCase();
                                                    if (s === "menunggu") {
                                                        return (
                                                            <div className="aksi-buttons">
                                                                <button
                                                                    className="btn-valid"
                                                                    onClick={() => handleOpenVerifyModal(lap, "valid")}
                                                                    disabled={actionLoading === lap.id_laporan}
                                                                    aria-label={`Tandai laporan ${lap.judul} sebagai Valid`}
                                                                >
                                                                    ✓ Valid
                                                                </button>
                                                                <button
                                                                    className="btn-invalid"
                                                                    onClick={() => handleOpenVerifyModal(lap, "invalid")}
                                                                    disabled={actionLoading === lap.id_laporan}
                                                                    aria-label={`Tandai laporan ${lap.judul} sebagai Invalid`}
                                                                >
                                                                    ✗ Invalid
                                                                </button>
                                                            </div>
                                                        );
                                                    }
                                                    if (s === "valid" || s === "diproses") {
                                                        return (
                                                            <button
                                                                className="btn-assign-trigger"
                                                                onClick={() => handleOpenAssignModal(lap)}
                                                            >
                                                                👤 {lap.id_petugas ? "Ganti Petugas" : "Assign"}
                                                            </button>
                                                        );
                                                    }
                                                    if (s === "invalid") {
                                                        return (
                                                            <span className="status-final">
                                                                ❌ Ditolak {lap.alasan_pembatalan && `(${lap.alasan_pembatalan})`}
                                                            </span>
                                                        );
                                                    }
                                                    if (s === "selesai") {
                                                        return (
                                                            <span className="status-final font-success">
                                                                Selesai
                                                            </span>
                                                        );
                                                    }
                                                    return <span className="status-final">-</span>;
                                                })()}
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* MODAL VERIFIKASI (VALID / INVALID) */}
            {showVerifyModal && verifyLaporan && (
                <div className="modal-overlay" onClick={handleCloseVerifyModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Konfirmasi Verifikasi Laporan</h2>
                            <button className="btn-close" onClick={handleCloseVerifyModal}>&times;</button>
                        </div>
                        <div className="modal-body">
                            <p style={{ margin: "0 0 1rem", fontSize: "0.95rem", color: "#334155" }}>
                                Apakah Anda yakin ingin memverifikasi laporan berikut sebagai 
                                <strong style={{ color: verifyStatus === "valid" ? "#10b981" : "#ef4444" }}> {verifyStatus.toUpperCase()}</strong>?
                            </p>
                            <div className="laporan-detail-summary">
                                <p><strong>ID Laporan:</strong> #{verifyLaporan.id_laporan}</p>
                                <p><strong>Judul Laporan:</strong> {verifyLaporan.judul}</p>
                                <p><strong>Kategori:</strong> <span className="badge badge-secondary">{verifyLaporan.kategori}</span></p>
                            </div>
                            
                            {verifyStatus === "invalid" && (
                                <div className="form-group" style={{ marginTop: "1.25rem" }}>
                                    <label htmlFor="rejection-reason" style={{ fontWeight: 600, color: "#374151" }}>
                                        Alasan Penolakan <span className="text-danger">*</span>
                                    </label>
                                    <textarea
                                        id="rejection-reason"
                                        className="filter-input"
                                        style={{ width: "100%", padding: "0.6rem", marginTop: "0.5rem", minHeight: "80px", fontFamily: "inherit" }}
                                        placeholder="Tulis alasan mengapa laporan ini tidak valid..."
                                        value={rejectionReason}
                                        onChange={(e) => setRejectionReason(e.target.value)}
                                        required
                                    />
                                </div>
                            )}
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn-cancel" onClick={handleCloseVerifyModal}>
                                Batal
                            </button>
                            <button 
                                type="button" 
                                className="btn-save" 
                                onClick={handleConfirmVerify}
                                style={{
                                    backgroundColor: verifyStatus === "valid" ? "#10b981" : "#ef4444",
                                    color: "#ffffff"
                                }}
                            >
                                Ya, Simpan
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL ASSIGN PETUGAS */}
            {showAssignModal && selectedLaporanForAssign && (
                <div className="modal-overlay" onClick={handleCloseAssignModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Assign Petugas</h2>
                            <button className="btn-close" onClick={handleCloseAssignModal}>&times;</button>
                        </div>
                        <div className="modal-body">
                            <div className="laporan-detail-summary">
                                <p><strong>ID Laporan:</strong> #{selectedLaporanForAssign.id_laporan}</p>
                                <p><strong>Judul Laporan:</strong> {selectedLaporanForAssign.judul}</p>
                                <p><strong>Kategori:</strong> <span className="badge badge-secondary">{selectedLaporanForAssign.kategori}</span></p>
                                <p><strong>Status:</strong> <span className={`badge ${getStatusClass(selectedLaporanForAssign.status_laporan)}`}>{selectedLaporanForAssign.status_laporan}</span></p>
                            </div>
                            <div className="form-group" style={{ marginTop: "1rem" }}>
                                <label htmlFor="select-petugas">Pilih Petugas Aktif:</label>
                                <select
                                    id="select-petugas"
                                    className="filter-select select-petugas-modal"
                                    value={tempSelectedPetugasId}
                                    onChange={(e) => setTempSelectedPetugasId(e.target.value)}
                                >
                                    <option value="">-- Pilih Petugas --</option>
                                    {petugasList
                                        .filter(p => (p.status || "").toLowerCase() === "aktif")
                                        .map(p => (
                                            <option key={p.id_petugas} value={p.id_petugas}>
                                                {p.nama} ({p.bidang || "Umum"})
                                            </option>
                                        ))
                                    }
                                </select>
                            </div>
                        </div>
                        <div className="modal-footer">
                            {selectedLaporanForAssign.id_petugas && (
                                <button type="button" className="btn-unassign" onClick={handleUnassign}>
                                    Lepas Petugas
                                </button>
                            )}
                            <div className="modal-footer-right">
                                <button type="button" className="btn-cancel" onClick={handleCloseAssignModal}>
                                    Batal
                                </button>
                                <button type="button" className="btn-save" onClick={handleSaveAssign} disabled={!tempSelectedPetugasId}>
                                    Simpan
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManajemenLaporan;