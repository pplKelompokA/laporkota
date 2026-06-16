import React from "react";
import { laporanAPI } from '../../services/laporanService';
import '../../styles/StatusUpdateModal.css';

const StatusUpdateModal = ({ reportId, currentStatus, isOpen, onClose, onSuccess }) => {
    const [newStatus, setNewStatus] = React.useState(currentStatus);
    const [loading, setLoading] = React.useState(false);
    const [error, setError] = React.useState(null);

    const handleStatusUpdate = async () => {
        if (newStatus === currentStatus) {
            onClose();
            return;
        }

        try {
            setLoading(true);
            setError(null);
            await laporanAPI.updateStatus(reportId, newStatus);
            onSuccess(newStatus);
            onClose();
        } catch (err) {
            setError(err.message || "Gagal mengupdate status");
        } finally {
            setLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <>
            <div className="modal-overlay" onClick={onClose}></div>
            <div className="modal">
                <div className="modal-header">
                    <h2>Update Status Laporan</h2>
                    <button className="modal-close" onClick={onClose}>×</button>
                </div>

                <div className="modal-body">
                    <p className="modal-label">ID Laporan: <span className="mono">{reportId}</span></p>

                    <label className="form-label">Status Baru</label>
                    <select
                        value={newStatus}
                        onChange={(e) => setNewStatus(e.target.value)}
                        className="status-select"
                    >
                        <option value="menunggu">Menunggu Verifikasi</option>
                        <option value="diproses">Sedang Diproses</option>
                        <option value="selesai">Selesai</option>
                    </select>

                    {error && <div className="error-message">{error}</div>}
                </div>

                <div className="modal-footer">
                    <button
                        onClick={onClose}
                        className="btn btn-secondary btn-small"
                        disabled={loading}
                    >
                        Batal
                    </button>
                    <button
                        onClick={handleStatusUpdate}
                        className="btn btn-primary btn-small"
                        disabled={loading}
                    >
                        {loading ? "Menyimpan..." : "Simpan"}
                    </button>
                </div>
            </div>
        </>
    );
};

export default StatusUpdateModal;
