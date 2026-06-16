// src/components/admin/Statistik.jsx
// Tambahkan / modifikasi bagian Export Data pada komponen Statistik Anda.
//
// Asumsi: komponen ini menerima prop `activeFilters` dari AdminDashboard,
// berisi objek filter yang sedang aktif (dateFrom, dateTo, status, kategori, dst.)

import React, { useState, useRef, useEffect } from "react";
import { exportExcel, exportPDF } from "../../utils/exportService";

// ── Komponen tombol Export (dapat dipakai standalone atau di dalam Statistik) ─
export function ExportButton({ activeFilters = {} }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(null); // "excel" | "pdf" | null
  const [error, setError] = useState(null);
  const dropdownRef = useRef(null);

  // Tutup dropdown jika klik di luar
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  async function handleExport(type) {
    setError(null);
    setLoading(type);
    setOpen(false);
    try {
      if (type === "excel") {
        await exportExcel(activeFilters);
      } else {
        await exportPDF(activeFilters);
      }
    } catch (err) {
      setError(err.message || "Gagal mengekspor data. Coba lagi.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div style={{ position: "relative", display: "inline-block" }} ref={dropdownRef}>
      {/* Tombol utama */}
      <button
        onClick={() => setOpen((prev) => !prev)}
        disabled={loading !== null}
        style={{
          display: "flex",
          alignItems: "center",
          gap: "6px",
          padding: "8px 16px",
          background: loading ? "#93C5FD" : "#1E40AF",
          color: "#fff",
          border: "none",
          borderRadius: "8px",
          fontSize: "14px",
          fontWeight: "600",
          cursor: loading ? "not-allowed" : "pointer",
          boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          transition: "background 0.2s",
        }}
      >
        {loading ? (
          <>
            <span
              style={{
                display: "inline-block",
                width: "14px",
                height: "14px",
                border: "2px solid #fff",
                borderTopColor: "transparent",
                borderRadius: "50%",
                animation: "spin 0.7s linear infinite",
              }}
            />
            {loading === "excel" ? "Membuat Excel..." : "Membuat PDF..."}
          </>
        ) : (
          <>
            ⬇ Export Data
            <span style={{ fontSize: "10px", marginLeft: "2px" }}>▾</span>
          </>
        )}
      </button>

      {/* Dropdown pilihan format */}
      {open && !loading && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            background: "#fff",
            border: "1px solid #E5E7EB",
            borderRadius: "10px",
            boxShadow: "0 8px 24px rgba(0,0,0,0.12)",
            minWidth: "180px",
            zIndex: 100,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              padding: "8px 12px",
              fontSize: "11px",
              color: "#6B7280",
              borderBottom: "1px solid #F3F4F6",
              fontWeight: "600",
              textTransform: "uppercase",
              letterSpacing: "0.05em",
            }}
          >
            Pilih Format
          </div>

          <ExportMenuItem
            icon="📊"
            label="Export Excel (.xlsx)"
            sublabel="Dengan ringkasan & detail"
            onClick={() => handleExport("excel")}
          />
          <ExportMenuItem
            icon="📄"
            label="Export PDF (.pdf)"
            sublabel="Siap cetak landscape A4"
            onClick={() => handleExport("pdf")}
            last
          />
        </div>
      )}

      {/* Pesan error */}
      {error && (
        <div
          style={{
            position: "absolute",
            top: "calc(100% + 6px)",
            right: 0,
            background: "#FEE2E2",
            border: "1px solid #FCA5A5",
            borderRadius: "8px",
            padding: "10px 14px",
            fontSize: "13px",
            color: "#7F1D1D",
            maxWidth: "260px",
            zIndex: 100,
            lineHeight: "1.5",
          }}
        >
          <strong>Gagal:</strong> {error}
          <button
            onClick={() => setError(null)}
            style={{
              marginLeft: "8px",
              background: "none",
              border: "none",
              color: "#7F1D1D",
              cursor: "pointer",
              fontWeight: "bold",
            }}
          >
            ✕
          </button>
        </div>
      )}

      {/* Keyframe untuk spinner */}
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

function ExportMenuItem({ icon, label, sublabel, onClick, last }) {
  const [hover, setHover] = useState(false);
  return (
    <button
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        display: "flex",
        alignItems: "center",
        gap: "10px",
        width: "100%",
        padding: "10px 14px",
        background: hover ? "#F0F9FF" : "transparent",
        border: "none",
        borderBottom: last ? "none" : "1px solid #F3F4F6",
        cursor: "pointer",
        textAlign: "left",
        transition: "background 0.15s",
      }}
    >
      <span style={{ fontSize: "20px" }}>{icon}</span>
      <span>
        <div style={{ fontSize: "13px", fontWeight: "600", color: "#111827" }}>{label}</div>
        <div style={{ fontSize: "11px", color: "#6B7280", marginTop: "1px" }}>{sublabel}</div>
      </span>
    </button>
  );
}

// ── Cara integrasi ke komponen Statistik yang sudah ada ──────────────────────
//
// Contoh integrasi minimal (tambahkan ExportButton ke header Statistik):
//
// import { ExportButton } from "./ExportButton"; // atau dari file ini
//
// function Statistik({ activeFilters }) {
//   return (
//     <div>
//       <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
//         <h2>Statistik Laporan</h2>
//         <ExportButton activeFilters={activeFilters} />
//       </div>
//       {/* ... konten statistik lain ... */}
//     </div>
//   );
// }
//
// Dan di AdminDashboard.jsx, kirim filter aktif sebagai prop:
//
// const [filters, setFilters] = useState({
//   dateFrom: "", dateTo: "", status: "semua", kategori: "semua",
//   lokasi: "", keyword: "",
// });
//
// <Statistik activeFilters={filters} />

export default ExportButton;
