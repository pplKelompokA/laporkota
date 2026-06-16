import React, { useState, useEffect } from "react";
import { petugasAPI } from '../../services/laporanService';
import { toast } from "react-toastify";
import '../../styles/ManajemenPetugas.css';

const ManajemenPetugas = () => {
    const [petugas, setPetugas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        nama: "", email: "", no_hp: "", bidang: "", status: "aktif", password: ""
    });

    const fetchPetugas = async () => {
        try {
            setLoading(true);
            const data = await petugasAPI.getAll();
            setPetugas(Array.isArray(data) ? data : data.data || []);
        } catch (err) {
            console.error("Gagal mengambil data petugas:", err);
            toast.error(err.message || "Gagal memuat daftar petugas");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPetugas(); }, []);

    const handleOpenModal = (petugasData = null) => {
        if (petugasData) {
            setEditingId(petugasData.id_petugas);
            setFormData({
                nama: petugasData.nama || "",
                email: petugasData.email || "",
                no_hp: petugasData.no_hp || "",
                bidang: petugasData.bidang || "",
                status: petugasData.status || "aktif",
                password: ""
            });
        } else {
            setEditingId(null);
            setFormData({ nama: "", email: "", no_hp: "", bidang: "", status: "aktif", password: "" });
        }
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingId(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (editingId) {
                await petugasAPI.update(editingId, formData);
                toast.success("Petugas berhasil diperbarui!");
            } else {
                await petugasAPI.create(formData);
                toast.success("Petugas baru berhasil ditambahkan!");
            }
            await fetchPetugas();
            handleCloseModal();
        } catch (err) {
            toast.error(err.message || "Gagal menyimpan data petugas");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Apakah Anda yakin ingin menghapus petugas ini?")) return;
        try {
            await petugasAPI.delete(id);
            toast.success("Petugas berhasil dihapus!");
            await fetchPetugas();
        } catch (err) {
            toast.error(err.message || "Gagal menghapus petugas");
        }
    };

    return (
        <div className="manajemen-petugas">
            <div className="petugas-header">
                <div className="header-content">
                    <h1>Manajemen Petugas</h1>
                    <p>Kelola daftar petugas yang akan menangani laporan</p>
                </div>
                {petugas.length > 0 && (
                    <button onClick={() => handleOpenModal()} className="btn-tambah">+ Tambah Petugas</button>
                )}
            </div>

            <div className="petugas-section">
                {loading ? (
                    <div className="loading-state"><p>⏳ Loading data...</p></div>
                ) : petugas.length === 0 ? (
                    <div className="empty-state-container">
                        <div className="empty-state-icon">👥</div>
                        <h3>Belum Ada Petugas Terdaftar</h3>
                        <p>Daftar petugas masih kosong. Silakan tambahkan petugas baru untuk mulai menugaskan laporan kerusakan kota.</p>
                        <button onClick={() => handleOpenModal()} className="btn-tambah-empty">+ Tambah Petugas Pertama</button>
                    </div>
                ) : (
                    <div className="table-wrapper">
                        <table className="petugas-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Nama Petugas</th>
                                    <th>Email</th>
                                    <th>No. WhatsApp</th>
                                    <th>Kategori Tugas/Bidang</th>
                                    <th>Status</th>
                                    <th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {petugas.map(pet => {
                                    const id = pet.id_user || pet.id_petugas;
                                    const status = pet.status_akun || pet.status || "aktif";
                                    const bidang = pet.alamat || pet.bidang || "";
                                    return (
                                    <tr key={id} className="table-row">
                                        <td data-label="ID"><span className="table-id">#{id}</span></td>
                                        <td data-label="Nama Petugas"><strong>{pet.nama}</strong></td>
                                        <td data-label="Email" style={{ textTransform: "lowercase" }}>{pet.email}</td>
                                        <td data-label="No. WhatsApp">{pet.no_hp || "-"}</td>
                                        <td data-label="Kategori Tugas/Bidang">
                                            <span className="badge badge-secondary">{bidang || "Umum"}</span>
                                        </td>
                                        <td data-label="Status">
                                            <span className={`badge ${status === "aktif" ? "badge-active" : "badge-inactive"}`}>
                                                {status}
                                            </span>
                                        </td>
                                        <td data-label="Aksi">
                                            <div className="aksi-buttons">
                                                <button onClick={() => handleOpenModal({
                                                    id_petugas: id,
                                                    nama: pet.nama,
                                                    email: pet.email,
                                                    no_hp: pet.no_hp,
                                                    bidang: bidang,
                                                    status: status
                                                })} className="btn-edit">Edit</button>
                                                <button onClick={() => handleDelete(id)} className="btn-delete">Hapus</button>
                                            </div>
                                        </td>
                                    </tr>
                                )})}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>{editingId ? "Edit" : "Tambah"} Petugas</h2>
                            <button className="btn-close" onClick={handleCloseModal}>&times;</button>
                        </div>
                        <form onSubmit={handleSubmit} className="modal-form">
                            <div className="modal-body">
                                <div className="form-group">
                                    <label htmlFor="nama">Nama Petugas <span className="text-danger">*</span></label>
                                    <input
                                        type="text"
                                        id="nama"
                                        name="nama"
                                        placeholder="Contoh: Ahmad Subarjo"
                                        value={formData.nama}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="email">Email <span className="text-danger">*</span></label>
                                    <input
                                        type="email"
                                        id="email"
                                        name="email"
                                        placeholder="Contoh: ahmad@laporkota.com"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="no_hp">No. WhatsApp <span className="text-danger">*</span></label>
                                    <input
                                        type="tel"
                                        id="no_hp"
                                        name="no_hp"
                                        placeholder="Contoh: 081234567890"
                                        value={formData.no_hp}
                                        onChange={handleInputChange}
                                        required
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="password">Password <span className="text-danger">{!editingId ? "*" : ""}</span></label>
                                    <input
                                        type="password"
                                        id="password"
                                        name="password"
                                        placeholder={editingId ? "Biarkan kosong jika tidak diubah" : "Password untuk petugas"}
                                        value={formData.password}
                                        onChange={handleInputChange}
                                        required={!editingId}
                                    />
                                </div>
                                <div className="form-group">
                                    <label htmlFor="bidang">Kategori Tugas / Bidang <span className="text-danger">*</span></label>
                                    <select
                                        id="bidang"
                                        name="bidang"
                                        value={formData.bidang}
                                        onChange={handleInputChange}
                                        required
                                    >
                                        <option value="">-- Pilih Bidang Tugas --</option>
                                        <option value="Infrastruktur">Infrastruktur</option>
                                        <option value="Kebersihan">Kebersihan</option>
                                        <option value="Keamanan">Keamanan</option>
                                        <option value="Bencana">Bencana</option>
                                        <option value="Fasilitas Umum">Fasilitas Umum</option>
                                    </select>
                                </div>
                                <div className="form-group">
                                    <label htmlFor="status">Status Keaktifan</label>
                                    <select
                                        id="status"
                                        name="status"
                                        value={formData.status}
                                        onChange={handleInputChange}
                                    >
                                        <option value="aktif">Aktif</option>
                                        <option value="nonaktif">Nonaktif</option>
                                    </select>
                                </div>
                            </div>
                            <div className="form-actions">
                                <button type="button" onClick={handleCloseModal} className="btn-cancel">Batal</button>
                                <button type="submit" className="btn-save">Simpan</button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManajemenPetugas;
