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
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 9999, padding: "1rem" }}>
      <div style={{ background: "#fff", borderRadius: 12, width: "100%", maxWidth: 480, overflow: "hidden" }}>
        <div style={{ padding: "1.25rem 1.5rem", borderBottom: "1px solid #eee", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#1e293b" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", padding: 4, borderRadius: 6, color: "#64748b", display: "flex" }}>
            <svg width={20} height={20} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M6 18L18 6M6 6l12 12" /></svg>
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

  const ICONS = ["📋", "🌊", "🛣️", "💡", "🗑️", "🎨", "🚰", "🌳", "🏗️", "⚠️", "🔧", "🏚️"];

  const mapData = (data) =>
    data.map((k) => ({
      id: k.id,
      name: k.nama,
      description: k.deskripsi,
      icon: k.icon || "📋",
      status: k.status,
      count: Number(k.jumlah_laporan) || 0,
      createdAt: new Date(k.created_at).toLocaleDateString("id-ID", {
        day: "numeric", month: "short", year: "numeric",
      }),
    }));

  const fetchData = () => {
    fetch("/api/kategori")
      .then((r) => r.json())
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
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const stats = useMemo(() => ({
    total: categories.length,
    aktif: categories.filter((c) => c.status === "aktif").length,
    nonaktif: categories.filter((c) => c.status === "nonaktif").length,
    totalLaporan: categories.reduce((s, c) => s + c.count, 0),
  }), [categories]);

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

  const handleSave = async () => {
    if (!form.name.trim()) { setFormError("Nama kategori wajib diisi."); return; }
    if (!form.description.trim()) { setFormError("Deskripsi wajib diisi."); return; }

    const body = { nama: form.name.trim(), deskripsi: form.description.trim(), icon: form.icon };
    const url = modal.type === "add" ? "/api/kategori" : `/api/kategori/${modal.data.id}`;
    const method = modal.type === "add" ? "POST" : "PUT";

    try {
      await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      fetchData();
      setModal(null);
    } catch (err) {
      setFormError("Gagal menyimpan: " + err.message);
    }
  };

  const handleDeactivate = async () => {
    await fetch(`/api/kategori/${modal.data.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "nonaktif" }),
    });
    fetchData();
    setModal(null);
  };

  const handleActivate = async () => {
    await fetch(`/api/kategori/${modal.data.id}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "aktif" }),
    });
    fetchData();
    setModal(null);
  };

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: 300, color: "#64748b", fontSize: 14 }}>
      Memuat data kategori...
    </div>
  );

  if (error) return (
    <div style={{ padding: "2rem", color: "#ef4444", fontSize: 14 }}>{error}</div>
  );

  return (
    <div style={{ padding: "1.75rem 2rem", background: "#f1f5f9", minHeight: "100%", fontFamily: "'Segoe UI', sans-serif", fontSize: 14 }}>

      {/* Page header */}
      <div style={{ marginBottom: "1.5rem", display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 22, fontWeight: 800, color: "#0f172a", letterSpacing: "-0.5px" }}>
            Manajemen Kategori Kerusakan
          </h1>
          <p style={{ margin: "4px 0 0", color: "#64748b", fontSize: 13.5 }}>
            Kelola daftar kategori laporan yang tersedia untuk warga.
          </p>
        </div>
        <button onClick={openAdd} style={{ display: "flex", alignItems: "center", gap: 7, background: "#1e3a5f", color: "#fff", border: "none", borderRadius: 8, padding: "0.6rem 1.2rem", fontSize: 13.5, fontWeight: 600, cursor: "pointer" }}>
          <svg width={16} height={16} fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24"><path d="M12 4v16m8-8H4" /></svg>
          Tambah Kategori
        </button>
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: "1.5rem" }}>
        {[
          { label: "Total Kategori", value: stats.total, color: "#1e3a5f", bg: "#eff6ff", icon: "M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A2 2 0 013 12V7a2 2 0 012-2z" },
          { label: "Kategori Aktif", value: stats.aktif, color: "#15803d", bg: "#f0fdf4", icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" },
          { label: "Nonaktif", value: stats.nonaktif, color: "#b45309", bg: "#fffbeb", icon: "M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" },
          { label: "Total Laporan", value: stats.totalLaporan, color: "#6d28d9", bg: "#f5f3ff", icon: "M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" },
        ].map((s) => (
          <div key={s.label} style={{ background: s.bg, borderRadius: 10, padding: "1rem 1.1rem", border: `1px solid ${s.color}20` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
              <div>
                <p style={{ margin: 0, fontSize: 12, color: s.color, fontWeight: 600, opacity: 0.8 }}>{s.label}</p>
                <p style={{ margin: "4px 0 0", fontSize: 26, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</p>
              </div>
              <div style={{ width: 36, height: 36, borderRadius: 8, background: `${s.color}18`, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <SvgIcon path={s.icon} size={18} color={s.color} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filter bar */}
      <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", padding: "1rem 1.25rem", marginBottom: "1rem", display: "flex", gap: 12, alignItems: "center" }}>
        <div style={{ position: "relative", flex: 1 }}>
          <div style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", pointerEvents: "none" }}>
            <SvgIcon path="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" size={16} color="#94a3b8" />
          </div>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau deskripsi kategori..."
            style={{ width: "100%", padding: "0.5rem 0.75rem 0.5rem 34px", border: "1.5px solid #e2e8f0", borderRadius: 7, fontSize: 13.5, color: "#1e293b", outline: "none", boxSizing: "border-box" }}
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          style={{ padding: "0.5rem 0.75rem", border: "1.5px solid #e2e8f0", borderRadius: 7, fontSize: 13.5, color: "#1e293b", background: "#fff", cursor: "pointer", outline: "none" }}
        >
          <option value="semua">Semua Status</option>
          <option value="aktif">Aktif</option>
          <option value="nonaktif">Nonaktif</option>
        </select>
        {(search || filterStatus !== "semua") && (
          <button onClick={() => { setSearch(""); setFilterStatus("semua"); }}
            style={{ display: "flex", alignItems: "center", gap: 5, padding: "0.5rem 0.9rem", border: "1.5px solid #e2e8f0", borderRadius: 7, background: "#f8fafc", cursor: "pointer", fontSize: 13, color: "#64748b", fontWeight: 500 }}>
            <svg width={14} height={14} fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path d="M4 4l16 16M4 20L20 4" /></svg>
            Reset
          </button>
        )}
      </div>

      {/* Count */}
      <p style={{ margin: "0 0 0.75rem", color: "#64748b", fontSize: 13 }}>
        Menampilkan <b style={{ color: "#1e293b" }}>{filtered.length}</b> kategori
      </p>

      {/* Table */}
      <div style={{ background: "#fff", borderRadius: 10, border: "1px solid #e2e8f0", overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr style={{ background: "#f8fafc", borderBottom: "1px solid #e2e8f0" }}>
              {["Kategori", "Deskripsi", "Jumlah Laporan", "Dibuat", "Status", "Aksi"].map((h) => (
                <th key={h} style={{ padding: "0.75rem 1rem", textAlign: "left", fontSize: 12, fontWeight: 700, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.05em", whiteSpace: "nowrap" }}>
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={6} style={{ padding: "2.5rem", textAlign: "center", color: "#94a3b8", fontSize: 14 }}>
                  Tidak ada kategori ditemukan.
                </td>
              </tr>
            ) : (
              filtered.map((cat, i) => (
                <tr
                  key={cat.id}
                  style={{ borderBottom: i < filtered.length - 1 ? "1px solid #f1f5f9" : "none" }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = "#f8fafc")}
                  onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                >
                  <td style={{ padding: "0.85rem 1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 8, background: "#f1f5f9", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
                        {cat.icon}
                      </div>
                      <span style={{ fontWeight: 600, color: "#1e293b", fontSize: 13.5 }}>{cat.name}</span>
                    </div>
                  </td>
                  <td style={{ padding: "0.85rem 1rem", maxWidth: 220 }}>
                    <span style={{ color: "#64748b", fontSize: 13, lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                      {cat.description}
                    </span>
                  </td>
                  <td style={{ padding: "0.85rem 1rem" }}>
                    <span style={{ background: "#eff6ff", color: "#1e40af", fontSize: 13, fontWeight: 700, padding: "3px 10px", borderRadius: 20 }}>
                      {cat.count.toLocaleString("id-ID")}
                    </span>
                  </td>
                  <td style={{ padding: "0.85rem 1rem", color: "#64748b", fontSize: 13, whiteSpace: "nowrap" }}>
                    {cat.createdAt}
                  </td>
                  <td style={{ padding: "0.85rem 1rem" }}>
                    <span style={{
                      background: cat.status === "aktif" ? "#f0fdf4" : "#fef9c3",
                      color: cat.status === "aktif" ? "#15803d" : "#854d0e",
                      fontSize: 12, fontWeight: 600, padding: "4px 10px", borderRadius: 20,
                      border: `1px solid ${cat.status === "aktif" ? "#bbf7d0" : "#fde68a"}`
                    }}>
                      {cat.status === "aktif" ? "● Aktif" : "○ Nonaktif"}
                    </span>
                  </td>
                  <td style={{ padding: "0.85rem 1rem" }}>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button
                        onClick={() => openEdit(cat)}
                        style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", border: "1.5px solid #e2e8f0", borderRadius: 6, background: "#fff", cursor: "pointer", color: "#475569", fontSize: 12, fontWeight: 500 }}
                      >
                        <SvgIcon path="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" size={14} />
                        Edit
                      </button>
                      {cat.status === "aktif" ? (
                        <button
                          onClick={() => openDeactivate(cat)}
                          style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", border: "1.5px solid #fde68a", borderRadius: 6, background: "#fffbeb", cursor: "pointer", color: "#92400e", fontSize: 12, fontWeight: 500 }}
                        >
                          <SvgIcon path="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" size={14} color="#92400e" />
                          Nonaktifkan
                        </button>
                      ) : (
                        <button
                          onClick={() => openActivate(cat)}
                          style={{ display: "flex", alignItems: "center", gap: 5, padding: "5px 10px", border: "1.5px solid #bbf7d0", borderRadius: 6, background: "#f0fdf4", cursor: "pointer", color: "#15803d", fontSize: 12, fontWeight: 500 }}
                        >
                          <SvgIcon path="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" size={14} color="#15803d" />
                          Aktifkan
                        </button>
                      )}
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
        <p style={{ margin: 0, fontSize: 12.5, color: "#0369a1", lineHeight: 1.55 }}>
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
                    style={{ width: 38, height: 38, borderRadius: 8, border: form.icon === ic ? "2px solid #1e3a5f" : "1.5px solid #e2e8f0", background: form.icon === ic ? "#eff6ff" : "#fff", fontSize: 18, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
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
                style={{ width: "100%", padding: "0.55rem 0.75rem", border: "1.5px solid #e2e8f0", borderRadius: 7, fontSize: 13.5, outline: "none", boxSizing: "border-box" }}
              />
            </div>
            <div>
              <label style={{ display: "block", fontSize: 13, fontWeight: 600, color: "#374151", marginBottom: 5 }}>
                Deskripsi <span style={{ color: "#ef4444" }}>*</span>
              </label>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                rows={3}
                placeholder="Jelaskan jenis kerusakan yang termasuk dalam kategori ini..."
                style={{ width: "100%", padding: "0.55rem 0.75rem", border: "1.5px solid #e2e8f0", borderRadius: 7, fontSize: 13.5, resize: "vertical", outline: "none", boxSizing: "border-box", fontFamily: "inherit" }}
              />
            </div>
            {formError && (
              <p style={{ margin: 0, color: "#ef4444", fontSize: 12.5, background: "#fef2f2", padding: "0.5rem 0.75rem", borderRadius: 6, border: "1px solid #fecaca" }}>
                {formError}
              </p>
            )}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, paddingTop: 4 }}>
              <button onClick={() => setModal(null)} style={{ padding: "0.55rem 1.1rem", border: "1.5px solid #e2e8f0", borderRadius: 7, background: "#fff", cursor: "pointer", fontSize: 13.5, color: "#374151", fontWeight: 500 }}>
                Batal
              </button>
              <button onClick={handleSave} style={{ padding: "0.55rem 1.25rem", border: "none", borderRadius: 7, background: "#1e3a5f", cursor: "pointer", fontSize: 13.5, color: "#fff", fontWeight: 600 }}>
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
              <button onClick={() => setModal(null)} style={{ padding: "0.55rem 1.2rem", border: "1.5px solid #e2e8f0", borderRadius: 7, background: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 500, color: "#374151" }}>
                Batal
              </button>
              <button onClick={handleDeactivate} style={{ padding: "0.55rem 1.2rem", border: "none", borderRadius: 7, background: "#d97706", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#fff" }}>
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
              <button onClick={() => setModal(null)} style={{ padding: "0.55rem 1.2rem", border: "1.5px solid #e2e8f0", borderRadius: 7, background: "#fff", cursor: "pointer", fontSize: 13.5, fontWeight: 500, color: "#374151" }}>
                Batal
              </button>
              <button onClick={handleActivate} style={{ padding: "0.55rem 1.2rem", border: "none", borderRadius: 7, background: "#15803d", cursor: "pointer", fontSize: 13.5, fontWeight: 600, color: "#fff" }}>
                Ya, Aktifkan
              </button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
