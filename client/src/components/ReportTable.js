import React from "react";

const ReportTable = ({ data = [], loading, onStatusUpdate, onViewDetail }) => {
    const getJudul = (item) => {
        return item.judul || item.judul_laporan || item.title || "-";
    };

    const getKategori = (item) => {
        return item.kategori || item.nama_kategori || item.category || "-";
    };

    const getTanggal = (item) => {
        const tanggal =
            item.tanggal ||
            item.tanggal_laporan ||
            item.created_at ||
            item.createdAt;

        if (!tanggal) return "-";

        return new Date(tanggal).toLocaleDateString("id-ID", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        });
    };

    const getStatus = (item) => {
        return item.status_laporan || item.status || "-";
    };

    const getStatusClass = (status) => {
        const s = status.toLowerCase();

        if (s.includes("menunggu") || s.includes("pending")) {
            return "status-badge status-menunggu";
        }

        if (s.includes("diproses") || s.includes("proses")) {
            return "status-badge status-diproses";
        }

        if (s.includes("selesai") || s.includes("valid")) {
            return "status-badge status-selesai";
        }

        if (s.includes("ditolak") || s.includes("invalid")) {
            return "status-badge status-ditolak";
        }

        return "status-badge";
    };

    if (loading) {
        return <div className="table-message">Memuat data laporan...</div>;
    }

    return (
        <div className="report-table-wrapper">
            <table className="report-table">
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
                    {data.length > 0 ? (
                        data.map((item) => {
                            const id = item.id_laporan || item.id;
                            const status = getStatus(item);

                            return (
                                <tr key={id}>
                                    <td>{id}</td>
                                    <td>{getJudul(item)}</td>
                                    <td>{getKategori(item)}</td>
                                    <td>
                                        <span className={getStatusClass(status)}>
                                            {status}
                                        </span>
                                    </td>
                                    <td>{getTanggal(item)}</td>
                                    <td>
                                        <div className="table-actions">
                                            <button
                                                className="btn-detail"
                                                onClick={() => onViewDetail(id)}
                                            >
                                                Detail
                                            </button>

                                            <button
                                                className="btn-update"
                                                onClick={() => onStatusUpdate(id)}
                                            >
                                                Verifikasi
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })
                    ) : (
                        <tr>
                            <td colSpan="6" className="empty-table">
                                Tidak ada data laporan
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default ReportTable;