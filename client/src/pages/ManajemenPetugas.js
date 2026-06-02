import React, { useState, useEffect } from "react";
import "../styles/ManajemenPetugas.css";

const ManajemenPetugas = () => {
    const [petugas, setPetugas] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [formData, setFormData] = useState({
        nama: "", email: "", no_hp: "", bidang: "", status: "aktif"
    });

    const fetchPetugas = async () => {
        try {
            const res = await fetch("http://localhost:5000/petugas");
            if (!res.ok) throw new Error("Error");
            const data = await res.json();
            setPetugas(data.data || []);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => { fetchPetugas(); }, []);

    const handleOpenModal = (petugasData = null) => {
        if (petugasData) {
            setEditingId(petugasData.id_petugas);
            setFormData(petugasData);
        } else {
            setEditingId(null);
            setFormData({ nama: "", email: "", no_hp: "", bidang: "", status: "aktif" });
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
            const method = editingId ? "PUT" : "POST";
            const url = editingId ? `http://localhost:5000/petugas/${editingId}` : "http://localhost:5000/petugas";
            const res = await fetch(url, {
                method,
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(formData)
            });
            if (!res.ok) throw new Error("Error");
            await fetchPetugas();
            handleCloseModal();
        } catch (err) {
            alert("Error: " + err.message);
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Hapus petugas ini?")) return;
        try {
            const res = await fetch(`http://localhost:5000/petugas/${id}`, { method: "DELETE" });
            if (!res.ok) throw new Error("Error");
            await fetchPetugas();
        } catch (err) {
            alert("Error: " + err.message);
        }
    };

    return (
        <div className="manajemen-petugas">
            <div className="petugas-header">
                <div className="header-content">
                    <h1>Manajemen Petugas</h1>
                    <p>Kelola daftar petugas yang akan menangani laporan</p>
                </div>
                <button onClick={() => handleOpenModal()} className="btn-tambah">+ Tambah Petugas</button>
            </div>

            <div className="petugas-section">
                {loading ? (
                    <div className="loading-state"><p>Loading...</p></div>
                ) : petugas.length === 0 ? (
                    <div className="empty-state"><p>Belum ada petugas</p></div>
                ) : (
                    <div className="table-wrapper">
                        <table className="petugas-table">
                            <thead>
                                <tr>
                                    <th>ID</th><th>Nama</th><th>Email</th><th>No HP</th><th>Bidang</th><th>Status</th><th>Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {petugas.map(pet => (
                                    <tr key={pet.id_petugas} className="table-row">
                                        <td>#{pet.id_petugas}</td><td>{pet.nama}</td><td>{pet.email}</td>
                                        <td>{pet.no_hp}</td><td>{pet.bidang}</td>
                                        <td><span className={`badge ${pet.status === "aktif" ? "badge-active" : "badge-inactive"}`}>{pet.status}</span></td>
                                        <td>
                                            <button onClick={() => handleOpenModal(pet)} className="btn-edit">Edit</button>
                                            <button onClick={() => handleDelete(pet.id_petugas)} className="btn-delete">Hapus</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {showModal && (
                <div className="modal-overlay" onClick={handleCloseModal}>
                    <div className="modal-content" onClick={e => e.stopPropagation()}>
                        <h2>{editingId ? "Edit" : "Tambah"} Petugas</h2>
                        <form onSubmit={handleSubmit}>
                            <input type="text" name="nama" placeholder="Nama" value={formData.nama} onChange={handleInputChange} required />
                            <input type="email" name="email" placeholder="Email" value={formData.email} onChange={handleInputChange} required />
                            <input type="tel" name="no_hp" placeholder="No HP" value={formData.no_hp} onChange={handleInputChange} required />
                            <select name="bidang" value={formData.bidang} onChange={handleInputChange} required>
                                <option value="">Pilih Bidang</option>
                                <option>Infrastruktur</option>
                                <option>Fasilitas Umum</option>
                                <option>Lingkungan</option>
                            </select>
                            <select name="status" value={formData.status} onChange={handleInputChange}>
                                <option value="aktif">Aktif</option>
                                <option value="nonaktif">Nonaktif</option>
                            </select>
                            <button type="submit" className="btn-save">Simpan</button>
                            <button type="button" onClick={handleCloseModal} className="btn-cancel">Batal</button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ManajemenPetugas;
