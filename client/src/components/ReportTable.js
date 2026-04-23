import React, { useState } from "react";
import { formatDate, getStatusColor, getStatusText } from "../utils/helpers";
import "../styles/ReportTable.css";

const ReportTable = ({ data, loading, onStatusUpdate, onViewDetail }) => {
    const [sortKey, setSortKey] = useState("tanggal_laporan");
    const [sortOrder, setSortOrder] = useState("desc");

    const handleSort = (key) => {
        if (sortKey === key) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortKey(key);
            setSortOrder("asc");
        }
    };

    const sortedData = [...(data || [])].sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];

        if (typeof aVal === "string") {
            return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }

        return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
    });

    if (loading) {
        return (
            <div className="table-loading">
                <div className="spinner"></div>
                <p>Memuat data...</p>
            </div>
        );
    }

    return (
        <div className="report-table-container">
            <table className="report-table">
                <thead>
                    <tr>
                        <th onClick={() => handleSort("id_laporan")}>
                            ID <span className="sort-icon">⇅</span>
                        </th>
                        <th onClick={() => handleSort("judul_laporan")}>
                            Judul <span className="sort-icon">⇅</span>
                        </th>
                        <th onClick={() => handleSort("kategori_nama")}>
                            Kategori <span className="sort-icon">⇅</span>
                        </th>
                        <th onClick={() => handleSort("status_laporan")}>
                            Status <span className="sort-icon">⇅</span>
                        </th>
                        <th onClick={() => handleSort("tanggal_laporan")}>
                            Tanggal <span className="sort-icon">⇅</span>
                        </th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    {sortedData.length > 0 ? (
                        sortedData.map((report) => (
                            <tr key={report.id_laporan}>
                                <td className="id-cell">{report.id_laporan}</td>
                                <td className="title-cell">
                                    <div className="title-content">
                                        <p className="title">{report.judul_laporan}</p>
                                        <p className="location">{report.lokasi_alamat}</p>
                                    </div>
                                </td>
                                <td>{report.nama_kategori}</td>
                                <td>
                                    <span
                                        className="status-badge"
                                        style={{
                                            backgroundColor: getStatusColor(report.status_laporan),
                                            color: "#fff"
                                        }}
                                    >
                                        {getStatusText(report.status_laporan)}
                                    </span>
                                </td>
                                <td className="date-cell">
                                    {formatDate(report.tanggal_laporan)}
                                </td>
                                <td className="action-cell">
                                    <button
                                        className="btn btn-small btn-info"
                                        onClick={() => onViewDetail(report.id_laporan)}
                                    >
                                        Detail
                                    </button>
                                    {report.status_laporan !== "selesai" && (
                                        <button
                                            className="btn btn-small btn-warning"
                                            onClick={() => onStatusUpdate(report.id_laporan)}
                                        >
                                            Update
                                        </button>
                                    )}
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" className="empty-state">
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
