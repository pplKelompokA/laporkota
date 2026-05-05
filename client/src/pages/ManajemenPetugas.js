import React, { useState, useEffect } from "react";
import "../styles/ManajemenPetugas.css";

const ManajemenPetugas = () => {
    const [petugas, setPetugas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [editData, setEditData] = useState(null);
    const [actionLoading, setActionLoading] = useState(null);

    const [form, setForm] = useState({
        nama: "", email: "", no_hp: "", bidang: "", status: "aktif"
    });

    const fetchPetugas = async () => {
        try {
            setLoading(true);
            setError(null);
            const res = await fetch("http://localhost:5000/petugas");
            const data = await res.json();
            setPetugas(data.data || []);
        } catch (err) {
            setError("Gagal mengambil data petugas");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPetugas(); }, []);

    const handleOpenModal = (data = null) => {
        if (data) {
            setEditData(data);
            setForm({
                nama: data.nama,
                email: data.email,
                no_hp: data.no_hp || "",
                bidang: data.bidang || "",
                status: data.status
            });
        } else {
            setEditData(null);
            setForm({ nama: "", email: "", no_hp: "", bidang: "", status: "aktif" });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditData(null);
        setForm({ nama: "", email: "", no_hp: "", bidang: "", status: "aktif" });
    };

    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        if (!form.nama || !form.email) {
            alert("Nama dan email wajib diisi!");
            return;
        }

        const url = editData
            ? `http://localhost:5000/petugas/${editData.id_petugas}`
            : "http://localhost:5000/petugas";
        const method = editData ? "PUT" : "POST";

        try {
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form)
            });
            const data = await res.json();
            if (data.success) {
                handleCloseModal();
                fetchPetugas();
            } else {
                alert(data.message || "Gagal menyimpan data");
            }
        } catch (err) {
            alert("Terjadi kesalahan, coba lagi");
        }
    };

    const handleDelete = async (id, nama) => {
        const konfirmasi = window.confirm(`Hapus petugas "${nama}"?`);
        if (!konfirmasi) return;

        setActionLoading(id);
        try {
            const res = await fetch(`http://localhost:5000/petugas/${id}`, { method: "DELETE" });
            const data = await res.json();
            if (data.success) {
                fetchPetugas();
            } else {
                alert(data.message || "Gagal menghapus petugas");
            }
        } catch (err) {
            alert("Terjadi kesalahan, coba lagi");
        } finally {
            setActionLoading(null);
        }
    };

    return (
        <div className="manajemen-petugas">
            <div className="petugas-header">
                <div>
                    <h1>Manajemen Petugas</h1>
                    <p>Kelola data petugas yang menangani laporan masuk.</p>
                </div>
                <button className="btn-tambah" onClick={() => handleOpenModal()}>
                    + Tambah Petugas
                </button>
            </div>

            <div className="table-section">
                {loading ? (
                    <div className="loading-state"><p>⏳ Memuat data...</p></div>
                ) : error ? (
                    <div className="error-state">
                        <p>❌ {error}</p>
                        <button onClick={fetchPetugas} className="btn-retry">Coba Lagi</button>
                    </div>
                ) : petugas.length === 0 ? (
                    <div className="empty-state"><p>📭 Belum ada data petugas.</p></div>
                ) : (
                    <div className="table-wrapper">
                        <table className="petugas-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nama</th>
                                    <th>Email</th>
                                    <th>No. HP</th>
                                    <th>Bidang</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {petugas.map(p => (
                                    <tr key={p.id_petugas}>
                                        <td>#{p.id_petugas}</td>
                                        <td>{p.nama}</td>
                                        <td>{p.email}</td>
                                        <td>{p.no_hp || "-"}</td>
                                        <td>{p.bidang || "-"}</td>
                                        <td>
                                            <span className={`badge ${p.status === "aktif" ? "badge-success" : "badge-danger"}`}>
                                                {p.status}
                                            </span>
                                        </td>
                                        <td>
                                            <div className="aksi-buttons">
                                                <button
                                                    className="btn-edit"
                                                    onClick={() => handleOpenModal(p)}
                                                >
                                                    ✏️ Edit
                                                </button>
                                                <button
                                                    className="btn-hapus"
                                                    onClick={() => handleDelete(p.id_petugas, p.nama)}
                                                    disabled={actionLoading === p.id_petugas}
                                                >
                                                    {actionLoading === p.id_petugas ? "⏳" : "🗑️ Hapus"}
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal Tambah / Edit */}
            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-box" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editData ? "Edit Petugas" : "Tambah Petugas"}</h2>
                            <button className="btn-close" onClick={handleCloseModal}>✕</button>
                        </div>
                        <div className="modal-body">
                            <div className="form-group">
                                <label>Nama <span className="required">*</span></label>
                                <input
                                    type="text"
                                    name="nama"
                                    value={form.nama}
                                    onChange={handleFormChange}
                                    placeholder="Nama lengkap petugas"
                                />
                            </div>
                            <div className="form-group">
                                <label>Email <span className="required">*</span></label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleFormChange}
                                    placeholder="email@laporkota.id"
                                />
                            </div>
                            <div className="form-group">
                                <label>No. HP</label>
                                <input
                                    type="text"
                                    name="no_hp"
                                    value={form.no_hp}
                                    onChange={handleFormChange}
                                    placeholder="08xxxxxxxxxx"
                                />
                            </div>
                            <div className="form-group">
                                <label>Bidang</label>
                                <input
                                    type="text"
                                    name="bidang"
                                    value={form.bidang}
                                    onChange={handleFormChange}
                                    placeholder="Contoh: Kebersihan, Infrastruktur"
                                />
                            </div>
                            <div className="form-group">
                                <label>Status</label>
                                <select name="status" value={form.status} onChange={handleFormChange}>
                                    <option value="aktif">Aktif</option>
                                    <option value="nonaktif">Nonaktif</option>
                                </select>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button className="btn-batal" onClick={handleCloseModal}>Batal</button>
                            <button className="btn-simpan" onClick={handleSubmit}>
                                {editData ? "Simpan Perubahan" : "Tambah Petugas"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManajemenPetugas;