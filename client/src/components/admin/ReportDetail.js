import React from "react";
import { useLaporanById } from '../../hooks/useAPI';
import { formatDate, getStatusColor, getStatusText } from '../../utils/helpers';
import '../../styles/ReportDetail.css';

const ReportDetail = ({ reportId, isOpen, onClose }) => {
    const { data, loading, error } = useLaporanById(reportId);

    if (!isOpen) return null;

    return (
        <>
            <div className="detail-overlay" onClick={onClose}></div>
            <div className="detail-modal" style={{ backgroundColor: "#ffffff", opacity: 1 }}>
                <div className="detail-header">
                    <h2>Detail Laporan</h2>
                    <button className="detail-close" onClick={onClose}>×</button>
                </div>

                <div className="detail-body">
                    {loading && (
                        <div className="detail-loading">
                            <div className="spinner"></div>
                            <p>Memuat data...</p>
                        </div>
                    )}

                    {error && (
                        <div className="error-message">
                            {error}
                        </div>
                    )}

                    {data && (
                        <div className="detail-content">
                            <div className="detail-section">
                                <h3>Informasi Laporan</h3>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <label>ID Laporan</label>
                                        <p className="mono">{data.id_laporan}</p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Status</label>
                                        <p>
                                            <span
                                                className="status-badge"
                                                style={{
                                                    backgroundColor: getStatusColor(data.status_laporan),
                                                    color: "#fff"
                                                }}
                                            >
                                                {getStatusText(data.status_laporan)}
                                            </span>
                                        </p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Judul</label>
                                        <p>{data.judul_laporan}</p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Kategori</label>
                                        <p>{data.nama_kategori}</p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Lokasi</label>
                                        <p>{data.lokasi_alamat}</p>
                                    </div>
                                    <div className="detail-item">
                                        <label>Pengguna</label>
                                        <p>{data.nama_user || "Anonim"}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="detail-section">
                                <h3>Tanggal & Waktu</h3>
                                <div className="detail-grid">
                                    <div className="detail-item">
                                        <label>Tanggal Laporan</label>
                                        <p>{formatDate(data.tanggal_laporan)}</p>
                                    </div>
                                    {data.tanggal_verifikasi && (
                                        <div className="detail-item">
                                            <label>Tanggal Verifikasi</label>
                                            <p>{formatDate(data.tanggal_verifikasi)}</p>
                                        </div>
                                    )}
                                    {data.tanggal_selesai && (
                                        <div className="detail-item">
                                            <label>Tanggal Selesai</label>
                                            <p>{formatDate(data.tanggal_selesai)}</p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {data.latitude && data.longitude && (
                                <div className="detail-section">
                                    <h3>Lokasi Geografis</h3>
                                    <div className="detail-grid">
                                        <div className="detail-item">
                                            <label>Latitude</label>
                                            <p className="mono">{data.latitude}</p>
                                        </div>
                                        <div className="detail-item">
                                            <label>Longitude</label>
                                            <p className="mono">{data.longitude}</p>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                <div className="detail-footer">
                    <button onClick={onClose} className="btn btn-primary btn-small">
                        Tutup
                    </button>
                </div>
            </div>
        </>
    );
};

export default ReportDetail;
