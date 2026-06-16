import React, { useState, useMemo, useEffect } from "react";

function SvgIcon({ path, size = 20, color = "currentColor" }) {
  return (
    <svg width={size} height={size} fill="none" stroke={color} strokeWidth="1.8"
      strokeLinecap="round" strokeLinejoin="round" viewBox="0 0 24 24">
      <path d={path} />
    </svg>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15, 23, 42, 0.45)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: "1rem" }}>
      <div style={{ background: "#fff", borderRadius: 12, width: "100%", maxWidth: 480, overflow: "hidden", boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)", border: "1px solid #e2e8f0" }}>
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #f1f5f9", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1e293b" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 6, borderRadius: 6, color: "#94a3b8", display: "flex", transition: "all 0.2s" }}
            onMouseEnter={e => e.currentTarget.style.color = "#475569"}
            onMouseLeave={e => e.currentTarget.style.color = "#94a3b8"}>
            <svg width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        <div style={{ padding: "1.5rem" }}>{children}</div>
      </div>
    </div>
  );
}

export default function ManajemenKategori() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("semua");
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState({ name: "", description: "", icon: "📋" });
  const [formError, setFormError] = useState("");
  const [toastMsg, setToastMsg] = useState(null); // { type: 'success'|'error'|'info', text: '' }

  const ICONS = ["📋", "🌊", "🛣️", "💡", "🗑️", "🎨", "🚰", "🌳", "🏗️", "⚠️", "🔧", "🏚️"];

  // Auto-dismiss toast notification after 4 seconds
  useEffect(() => {
    if (toastMsg) {
      const timer = setTimeout(() => {
        setToastMsg(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toastMsg]);

  const mapData = (data) => {
    const arr = Array.isArray(data) ? data : (data?.data || []);
    return arr.map((k) => ({
      id: k.id_kategori,
      name: k.nama_kategori,
      description: k.deskripsi || k.deskripsi_kategori || "",
      icon: k.icon || "📋",
      status: k.status === "aktif" || k.status_kategori === "aktif" ? "aktif" : "nonaktif",
      count: Number(k.jumlah_laporan) || 0,
      createdAt: k.created_at ? new Date(k.created_at).toLocaleDateString("id-ID", {
        day: "numeric", month: "short", year: "numeric",
      }) : "-",
    }));
  };

  const fetchData = () => {
    fetch("/api/kategori")
      .then((r) => {
        if (!r.ok) throw new Error("Gagal mengambil data dari server");
        return r.json();
      })
      .then((data) => {
        setCategories(mapData(data));
        setLoading(false);
      })
      .catch((err) => {
        setError("Gagal memuat data: " + err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filtered = useMemo(() =>
    categories.filter((c) => {
      const matchSearch =
        c.name.toLowerCase().includes(search.toLowerCase()) ||
        c.description.toLowerCase().includes(search.toLowerCase());
      const matchStatus = filterStatus === "semua" || c.status === filterStatus;
      return matchSearch && matchStatus;
    }),
    [categories, search, filterStatus]
  );

  const openAdd = () => {
    setForm({ name: "", description: "", icon: "📋" });
    setFormError("");
    setModal({ type: "add" });
  };

  const openEdit = (cat) => {
    setForm({ name: cat.name, description: cat.description, icon: cat.icon });
    setFormError("");
    setModal({ type: "edit", data: cat });
  };

  const openDeactivate = (cat) => setModal({ type: "deactivate", data: cat });
  const openActivate = (cat) => setModal({ type: "activate", data: cat });
  const openDelete = (cat) => setModal({ type: "delete", data: cat });

  const handleSave = async () => {
    if (!form.name.trim()) { setFormError("Nama kategori wajib diisi."); return; }

    const body = { 
      nama: form.name.trim(), 
      deskripsi: (form.description || "").trim(), 
      icon: form.icon 
    };
    const url = modal.type === "add" ? "/api/kategori" : `/api/kategori/${modal.data.id}`;
    const method = modal.type === "add" ? "POST" : "PUT";

    try {
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Gagal menyimpan data kategori.");
      }

      setToastMsg({
        type: "success",
        text: modal.type === "add" ? "Kategori baru berhasil ditambahkan!" : "Kategori berhasil diperbarui!"
      });
      fetchData();
      setModal(null);
    } catch (err) {
      setFormError(err.message);
    }
  };

  const handleDeactivate = async () => {
    try {
      const response = await fetch(`/api/kategori/${modal.data.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "nonaktif" }),
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Gagal mengubah status kategori.");
      }

      setToastMsg({
        type: "success",
        text: `Kategori "${modal.data.name}" berhasil dinonaktifkan.`
      });
      fetchData();
      setModal(null);
    } catch (err) {
      setToastMsg({ type: "error", text: err.message });
      setModal(null);
    }
  };

  const handleActivate = async () => {
    try {
      const response = await fetch(`/api/kategori/${modal.data.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "aktif" }),
      });
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.message || "Gagal mengubah status kategori.");
      }

      setToastMsg({
        type: "success",
        text: `Kategori "${modal.data.name}" berhasil diaktifkan.`
      });
      fetchData();
      setModal(null);
    } catch (err) {
      setToastMsg({ type: "error", text: err.message });
      setModal(null);
    }
  };

  const handleDelete = async () => {
    try {
      const response = await fetch(`/api/kategori/${modal.data.id}`, {
        method: "DELETE"
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal menghapus kategori.");
      }

      // Check if it was a soft delete (due to existing reports) or hard delete
      const isSoft = data.message.includes("diubah menjadi nonaktif");
      setToastMsg({
        type: isSoft ? "info" : "success",
        text: data.message || "Kategori berhasil dihapus."
      });

      fetchData();
      setModal(null);
    } catch (err) {
      setToastMsg({ type: "error", text: err.message });
      setModal(null);
    }
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 320, color: "#64748b", fontSize: 14, fontFamily: "system-ui, sans-serif" }}>
      Memuat data kategori...
    </div>
  );

  if (error) return (
    <div style={{ padding: "2rem", color: "#ef4444", fontSize: 14, fontFamily: "system-ui, sans-serif" }}>
      ⚠️ {error}
    </div>
  );

  return (
    <div style={{ padding: "2rem", background: "#f8fafc", minHeight: "100vh", fontFamily: '"Inter", system-ui, -apple-system, sans-serif', fontSize: 14 }}>

      {/* Page header */}
      <div style={{ marginBottom: "1.75rem", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 12 }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 24, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.025em" }}>
            Manajemen Kategori Kerusakan
          </h1>
          <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 14 }}>
            Kelola daftar kategori laporan yang tersedia untuk warga.
          </p>
        </div>
        <button onClick={openAdd} style={{ display: "flex", alignItems: "center", gap: 6, background: "#1e3a5f", color: "#fff", border: "none", borderRadius: 8, padding: "0.55rem 1.15rem", fontSize: 13.5, fontWeight: 600, cursor: "pointer", transition: "background 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.background = "#152c4a"}
          onMouseLeave={e => e.currentTarget.style.background = "#1e3a5f"}>
          <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" /></svg>
          Tambah Kategori
        </button>
      </div>

      {/* TOAST SUCCESS/ERROR BANNER */}
      {toastMsg && (
        <div style={{
          background: toastMsg.type === "success" ? "#ecfdf5" : toastMsg.type === "error" ? "#fef2f2" : "#f0f9ff",
          border: `1px solid ${toastMsg.type === "success" ? "#a7f3d0" : toastMsg.type === "error" ? "#fecaca" : "#bae6fd"}`,
          color: toastMsg.type === "success" ? "#065f46" : toastMsg.type === "error" ? "#991b1b" : "#0369a1",
          padding: "0.75rem 1rem",
          borderRadius: 8,
          marginBottom: "1rem",
          fontSize: 13.5,
          fontWeight: 500,
          display: "flex",
          alignItems: "center",
          gap: 8,
          boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.05)",
          transition: "all 0.3s ease"
        }}>
          {toastMsg.type === "success" ? (
            <svg width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          ) : toastMsg.type === "error" ? (
            <svg width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
          ) : (
            <svg width={18} height={18} fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          )}
          <span>{toastMsg.text}</span>
        </div>
      )}

      {/* Filter bar */}
      <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", padding: "1rem", marginBottom: "1rem", display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
          <div style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", pointerEvents: "none", display: "flex" }}>
            <SvgIcon path="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" size={16} color="#94a3b8" />
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau deskripsi kategori..."
            style={{ width: "100%", padding: "0.55rem 0.75rem 0.55rem 36px", border: "1.5px solid #e2e8f0", borderRadius: 8, fontSize: 13.5, color: "#1e293b", outline: "none", boxSizing: "border-box", transition: "all 0.2s" }}
            onFocus={e => e.target.style.borderColor = "#cbd5e1"}
            onBlur={e => e.target.style.borderColor = "#e2e8f0"}
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{ padding: "0.55rem 0.75rem", border: "1.5px solid #e2e8f0", borderRadius: 8, fontSize: 13.5, color: "#334155", background: "#fff", cursor: "pointer", outline: "none" }}
        >
          <option value="semua">Semua Status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
        {(search || filterStatus !== "semua") && (
          <button onClick={() => { setSearch(""); setFilterStatus("semua"); }}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "0.55rem 1rem", border: "1.5px solid #e2e8f0", borderRadius: 8, background: "#f8fafc", cursor: "pointer", fontSize: 13, color: "#64748b", fontWeight: 600, transition: "all 0.15s" }}
            onMouseEnter={e => e.currentTarget.style.background = "#e2e8f0"}
            onMouseLeave={e => e.currentTarget.style.background = "#f8fafc"}>
            <svg width={14} height={14} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M4 4l16 16M4 20L20 4" /></svg>
            Reset
          </button>
        )}
      </div>

      {/* Count */}
      <p style={{ margin: "0 0 0.75rem 4px", color: "#64748b", fontSize: 13.5 }}>
        Menampilkan <b style={{ color: "#1e293b" }}>{filtered.length}</b> kategori
      </p>

      {/* Table */}
      <div style={{ background: "#fff", borderRadius: 12, border: "1px solid #e2e8f0", overflowX: "auto", boxShadow: "0 1px 3px rgba(0,0,0,0.01)" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["Kategori", "Deskripsi", "Jumlah Laporan", "Dibuat", "Status", "Aksi"].map((h) => (
                <th key={h} style={{ padding: "0.85rem 1.25rem", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: "3.5rem 2.5rem", textAlign: "center", color: "#94a3b8" }}>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
                    <svg width="40" height="40" fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" style={{ color: "#cbd5e1" }}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                    <span style={{ fontSize: 14.5, fontWeight: 500, color: "#64748b" }}>Tidak ada kategori ditemukan.</span>
                  </div>
                </td>
              </tr>
            ) : (
              filtered.map((cat, i) => (
                <tr
                  key={cat.id}
                  style={{ borderBottom: i < filtered.length - 1 ? "1px solid #f1f5f9" : "none", transition: "all 0.15s" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#fafbfd")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <td style={{ padding: "0.95rem 1.25rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 38, height: 38, borderRadius: 8, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 19, flexShrink: 0 }}>
                        {cat.icon}
                      </div>
                      <span style={{ fontWeight: 600, color: "#1e293b", fontSize: 14 }}>{cat.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "0.95rem 1.25rem", maxWidth: 260 }}>
                    <span style={{ color: "#64748b", fontSize: 13.5, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }} title={cat.description}>
                      {cat.description || <span style={{ italic: true, color: "#cbd5e1" }}>Tidak ada deskripsi</span>}
                    </span>
                  </td>
                  <td style={{ padding: "0.95rem 1.25rem" }}>
                    <span style={{ background: "#eff6ff", color: "#1e40af", fontSize: 12.5, fontWeight: 700, padding: "3px 9px", borderRadius: 20 }}>
                      {cat.count.toLocaleString("id-ID")} Laporan
                    </span>
                  </td>
                  <td style={{ padding: "0.95rem 1.25rem", color: "#64748b", fontSize: 13.5, whiteSpace: "nowrap" }}>
                    {cat.createdAt}
                  </td>
                  <td style={{ padding: "0.95rem 1.25rem" }}>
                    <span style={{
                      display: "inline-flex", alignItems: "center", gap: 4, whiteSpace: "nowrap",
                      background: cat.status === "aktif" ? "#ecfdf5" : "#f1f5f9",
                      color: cat.status === "aktif" ? "#10b981" : "#64748b",
                      fontSize: 12, fontWeight: 700, padding: "4px 10px", borderRadius: 20,
                      border: `1px solid ${cat.status === "aktif" ? "#a7f3d0" : "#cbd5e1"}`
                    }}>
                      {cat.status === "aktif" ? "● Aktif" : "○ Nonaktif"}
                    </span>
                  </td>
                  <td style={{ padding: "0.95rem 1.25rem" }}>
                    <div style={{ display: "flex", gap: 6, flexWrap: "nowrap" }}>
                      
                      {/* EDIT BUTTON */}
                      <button
                        onClick={() => openEdit(cat)}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", border: "1.5px solid #cbd5e1", borderRadius: 6, background: "#fff", cursor: "pointer", color: "#475569", fontSize: 12, fontWeight: 600, transition: "all 0.15s" }}
                        onMouseEnter={e => { e.currentTarget.style.background = "#f8fafc"; e.currentTarget.style.borderColor = "#94a3b8"; }}
                        onMouseLeave={e => { e.currentTarget.style.background = "#fff"; e.currentTarget.style.borderColor = "#cbd5e1"; }}
                      >
                        <SvgIcon path="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" size={13} />
                        Edit
                      </button>

                      {/* ACTIVATE / DEACTIVATE BUTTON */}
                      {cat.status === "aktif" ? (
                        <button
                          onClick={() => openDeactivate(cat)}
                          style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", border: "1.5px solid #fde68a", borderRadius: 6, background: "#fffbeb", cursor: "pointer", color: "#92400e", fontSize: 12, fontWeight: 600, transition: "all 0.15s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#fef3c7"}
                          onMouseLeave={e => e.currentTarget.style.background = "#fffbeb"}
                        >
                          <SvgIcon path="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" size={13} color="#92400e" />
                          Nonaktifkan
                        </button>
                      ) : (
                        <button
                          onClick={() => openActivate(cat)}
                          style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", border: "1.5px solid #bbf7d0", borderRadius: 6, background: "#f0fdf4", cursor: "pointer", color: "#15803d", fontSize: 12, fontWeight: 600, transition: "all 0.15s" }}
                          onMouseEnter={e => e.currentTarget.style.background = "#dcfce7"}
                          onMouseLeave={e => e.currentTarget.style.background = "#f0fdf4"}
                        >
                          <SvgIcon path="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" size={13} color="#15803d" />
                          Aktifkan
                        </button>
                      )}

                      {/* DELETE BUTTON */}
                      <button
                        onClick={() => openDelete(cat)}
                        style={{ display: "flex", alignItems: "center", gap: 4, padding: "5px 10px", border: "1.5px solid #fca5a5", borderRadius: 6, background: "#fff5f5", cursor: "pointer", color: "#b91c1c", fontSize: 12, fontWeight: 600, transition: "all 0.15s" }}
                        onMouseEnter={e => e.currentTarget.style.background = "#fee2e2"}
                        onMouseLeave={e => e.currentTarget.style.background = "#fff5f5"}
                      >
                        <SvgIcon path="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" size={13} color="#b91c1c" />
                        Hapus
                      </button>

                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Info note */}
      <div style={{ marginTop: "1rem", background: "#f0f9ff", border: "1px solid #bae6fd", borderRadius: 8, padding: "0.75rem 1rem", display: "flex", gap: 8, alignItems: "flex-start" }}>
        <SvgIcon path="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" size={16} color="#0369a1" />
        <p style={{ margin: 0, fontSize: 13, color: "#0369a1", lineHeight: 1.55 }}>
          <b>Catatan:</b> Kategori yang dinonaktifkan tidak akan muncul pada form pelaporan warga, namun tetap tersimpan pada laporan lama untuk menjaga konsistensi histori data.
        </p>
      </div>

      {/* Modal: Add / Edit */}
      {(modal?.type === "add" || modal?.type === "edit") && (
        <Modal title={modal.type === "add" ? "Tambah Kategori Baru" : "Edit Kategori"} onClose={() => setModal(null)}>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>Ikon Kategori</label>
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                {ICONS.map((ic) => (
                  <button key={ic} onClick={() => setForm((f) => ({ ...f, icon: ic }))}
                    style={{ width: 38, height: 38, borderRadius: 8, border: form.icon === ic ? "2px solid #1e3a5f" : "1.5px solid #e2e8f0", background: form.icon === ic ? "#eff6ff" : "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", transition: "all 0.15s" }}>
                    {ic}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>
                Nama Kategori <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <input
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Contoh: Kerusakan Jembatan"
                style={{ width: "100%", padding: "0.55rem 0.75rem", border: "1.5px solid #cbd5e1", borderRadius: 8, fontSize: 13.5, outline: "none", boxSizing: "border-box" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>
                Deskripsi <span style={{ color: "#94a3b8", fontWeight: 400 }}>(Opsional)</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
                placeholder="Jelaskan jenis kerusakan yang termasuk dalam kategori ini..."
                style={{ width: "100%", padding: "0.55rem 0.75rem", border: "1.5px solid #cbd5e1", borderRadius: 8, fontSize: 13.5, resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "inherit" }}
              />
            </div>
            {formError && (
              <p style={{ margin: 0, color: "#ef4444", fontSize: 12.5, background: "#fef2f2", padding: "0.5rem 0.75rem", borderRadius: 6, border: "1px solid #fecaca", display: "flex", alignItems: "center", gap: 5 }}>
                <span>⚠️ {formError}</span>
              </p>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 4 }}>
              <button onClick={() => setModal(null)} style={{ padding: "0.55rem 1.1rem", border: "1.5px solid #cbd5e1", borderRadius: 8, background: "#fff", cursor: "pointer", fontSize: 13.5, color: "#374151", fontWeight: 600, transition: "all 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
                Batal
              </button>
              <button onClick={handleSave} style={{ padding: "0.55rem 1.25rem", border: "none", borderRadius: 8, background: "#1e3a5f", cursor: "pointer", fontSize: 13.5, color: "#fff", fontWeight: 600, transition: "background 0.2s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#152c4a"}
                onMouseLeave={e => e.currentTarget.style.background = "#1e3a5f"}>
                {modal.type === "add" ? "Tambah Kategori" : "Simpan Perubahan"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Deactivate */}
      {modal?.type === "deactivate" && (
        <Modal title="Nonaktifkan Kategori" onClose={() => setModal(null)}>
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#fffbeb", border: "1px solid #fde68a", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
              <SvgIcon path="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" size={26} color="#d97706" />
            </div>
            <p style={{ margin: "0 0 0.5rem", fontWeight: 700, color: "#1e293b", fontSize: 15 }}>
              Nonaktifkan "{modal.data.name}"?
            </p>
            <p style={{ margin: "0 0 1.5rem", color: "#64748b", fontSize: 13.5, lineHeight: 1.6 }}>
              Kategori ini tidak akan muncul pada form laporan warga. Laporan lama yang menggunakan kategori ini <b>tidak akan terpengaruh</b>.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button onClick={() => setModal(null)} style={{ padding: "0.55rem 1.2rem", border: "1.5px solid #cbd5e1", borderRadius: 8, background: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#374151", transition: "all 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
                Batal
              </button>
              <button onClick={handleDeactivate} style={{ padding: "0.55rem 1.2rem", border: "none", borderRadius: 8, background: "#d97706", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#fff", transition: "all 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#b45309"}
                onMouseLeave={e => e.currentTarget.style.background = "#d97706"}>
                Ya, Nonaktifkan
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Activate */}
      {modal?.type === "activate" && (
        <Modal title="Aktifkan Kategori" onClose={() => setModal(null)}>
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#f0fdf4", border: "1px solid #bbf7d0", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
              <SvgIcon path="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" size={26} color="#15803d" />
            </div>
            <p style={{ margin: "0 0 0.5rem", fontWeight: 700, color: "#1e293b", fontSize: 15 }}>
              Aktifkan kembali "{modal.data.name}"?
            </p>
            <p style={{ margin: "0 0 1.5rem", color: "#64748b", fontSize: 13.5, lineHeight: 1.6 }}>
              Kategori ini akan kembali muncul pada form laporan warga dan dapat dipilih untuk laporan baru.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button onClick={() => setModal(null)} style={{ padding: "0.55rem 1.2rem", border: "1.5px solid #cbd5e1", borderRadius: 8, background: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#374151", transition: "all 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
                Batal
              </button>
              <button onClick={handleActivate} style={{ padding: "0.55rem 1.2rem", border: "none", borderRadius: 8, background: "#15803d", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#fff", transition: "all 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#166534"}
                onMouseLeave={e => e.currentTarget.style.background = "#15803d"}>
                Ya, Aktifkan
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* Modal: Delete */}
      {modal?.type === "delete" && (
        <Modal title="Hapus Kategori" onClose={() => setModal(null)}>
          <div style={{ textAlign: "center" }}>
            <div style={{ width: 56, height: 56, borderRadius: "50%", background: "#fef2f2", border: "1px solid #fca5a5", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 1rem" }}>
              <SvgIcon path="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" size={26} color="#b91c1c" />
            </div>
            <p style={{ margin: "0 0 0.5rem", fontWeight: 700, color: "#1e293b", fontSize: 15 }}>
              Hapus Kategori "{modal.data.name}"?
            </p>
            <p style={{ margin: "0 0 1.5rem", color: "#64748b", fontSize: 13.5, lineHeight: 1.6 }}>
              Apakah Anda yakin ingin menghapus kategori ini? <br />
              <span style={{ color: "#b91c1c", fontWeight: 600 }}>Penting:</span> Jika kategori ini masih digunakan oleh laporan warga, kategori <b>tidak akan dihapus permanen</b>, melainkan statusnya diubah menjadi <b>nonaktif</b> demi keamanan data laporan lama.
            </p>
            <div style={{ display: "flex", gap: 8, justifyContent: "center" }}>
              <button onClick={() => setModal(null)} style={{ padding: "0.55rem 1.2rem", border: "1.5px solid #cbd5e1", borderRadius: 8, background: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#374151", transition: "all 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#f1f5f9"}
                onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
                Batal
              </button>
              <button onClick={handleDelete} style={{ padding: "0.55rem 1.2rem", border: "none", borderRadius: 8, background: "#b91c1c", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#fff", transition: "all 0.15s" }}
                onMouseEnter={e => e.currentTarget.style.background = "#991b1b"}
                onMouseLeave={e => e.currentTarget.style.background = "#b91c1c"}>
                Ya, Hapus
              </button>
            </div>
          </div>
        </Modal>
      )}

    </div>
  );
}
