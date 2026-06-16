import React from "react";

function formatTanggal(tanggal) {
  if (!tanggal) return "-";

  const date = new Date(tanggal);
  return date.toLocaleDateString("id-ID", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusLabel(status) {
  if (status === "todo") return "To Do";
  if (status === "in_progress") return "In Progress";
  if (status === "selesai") return "Selesai";
  return status;
}

function getStatusClass(status) {
  if (status === "todo") return "badge-status todo";
  if (status === "in_progress") return "badge-status in-progress";
  if (status === "selesai") return "badge-status selesai";
  return "badge-status";
}

function TaskCard({ item, onAmbilTugas }) {
  return (
    <div className="task-card">
      <div className="task-top">
        <span className="task-code">{item.id_laporan}</span>
        <span className={getStatusClass(item.status_laporan)}>
          {getStatusLabel(item.status_laporan)}
        </span>
      </div>

      <h3 className="task-title">{item.judul_laporan}</h3>
      <p className="task-desc">{item.lokasi_alamat}</p>

      <div className="task-meta">
        <span>{formatTanggal(item.tanggal_laporan)}</span>
        <span>{item.nama_kategori || "-"}</span>
        <span>{item.nama_petugas ? `Petugas: ${item.nama_petugas}` : "Belum diambil"}</span>
      </div>

      <div className="task-actions">
        {item.status_laporan === "todo" && !item.id_penugasan && (
          <button className="btn-outline" onClick={() => onAmbilTugas(item.id_laporan)}>
            Ambil Tugas
          </button>
        )}

        <button className="btn-primary">Detail</button>
      </div>
    </div>
  );
}

export default TaskCard;