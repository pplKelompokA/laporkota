import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { io } from "socket.io-client";
import "./PetugasDashboard.css";
import {
  LayoutDashboard,
  FileText,
  LogOut,
  Search,
  Bell,
  ThumbsUp,
  ThumbsDown,
  Settings,
  Users,
  ClipboardList,
  CheckCircle,
  CheckCircle2,
  Clock,
  XCircle,
  TrendingUp,
  TrendingDown,
  MapPin,
  ChevronRight,
  Briefcase,
  User,
  Upload,
} from "lucide-react";

const reports = [
  {
    id: 1,
    title: "Jalan Berlubang di Jl. Sudirman",
    description: "Terdapat lubang besar di tengah jalan yang membahayakan pengendara, terutama saat malam hari.",
    category: "Infrastruktur",
    location: "Jl. Sudirman No. 45, Jakarta Pusat",
    date: "22 Apr 2026",
    status: "proses",
    petugas: "Rafayel Salihin",
    likes: 24,
    dislikes: 2,
  },
  {
    id: 2,
    title: "Lampu Jalan Mati di Perumahan Griya Asri",
    description: "Beberapa lampu jalan di blok B dan C sudah tidak menyala selama 2 minggu.",
    category: "Penerangan",
    location: "Perumahan Griya Asri, Blok B-C",
    date: "21 Apr 2026",
    status: "pending",
    likes: 18,
    dislikes: 0,
  },
  {
    id: 3,
    title: "Sampah Menumpuk di TPS Pasar Minggu",
    description: "Sampah sudah menumpuk lebih dari 3 hari dan belum diangkut, menyebabkan bau tidak sedap.",
    category: "Kebersihan",
    location: "Pasar Minggu, Jakarta Selatan",
    date: "20 Apr 2026",
    status: "selesai",
    petugas: "Rafayel Salihin",
    likes: 41,
    dislikes: 1,
  },
  {
    id: 4,
    title: "Pohon Tumbang di Jl. Merdeka",
    description: "Ada pohon besar yang tumbang dan menutupi separuh jalan raya.",
    category: "Infrastruktur",
    location: "Jl. Merdeka No. 10",
    date: "23 Apr 2026",
    status: "pending",
    likes: 12,
    dislikes: 0,
  },
  {
    id: 5,
    title: "Selokan Mampet Banjir",
    description: "Setiap hujan turun selalu banjir karena selokan utama mampet penuh lumpur.",
    category: "Kebersihan",
    location: "Komp. Bunga Indah",
    date: "24 Apr 2026",
    status: "pending",
    likes: 5,
    dislikes: 0,
  },
  {
    id: 6,
    title: "Tiang Listrik Miring",
    description: "Tiang listrik hampir roboh, sangat berbahaya bagi warga sekitar.",
    category: "Penerangan",
    location: "Jl. Pahlawan",
    date: "25 Apr 2026",
    status: "pending",
    likes: 33,
    dislikes: 1,
  },
];

const menuItems = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard", key: "dashboard" },
  { icon: <FileText size={18} />, label: "Laporan", key: "laporan" },
  { icon: <User size={18} />, label: "Profil", key: "profil" },
];

const filterTabs = ["Semua", "Pending", "Proses", "Selesai", "Ditolak"];

const statusLabel = { 
  pending: "Pending", 
  proses: "Diproses", 
  selesai: "Selesai", 
  ditolak: "Ditolak",
  valid: "Valid",
  menunggu: "Menunggu",
  invalid: "Invalid",
  diproses: "Diproses",
  in_progress: "Diproses"
};

export default function PetugasDashboard() {
  const { user, logout: onLogout, token } = useAuth();
  const petugasName = user?.nama || "Petugas";
  const petugasInitials = petugasName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase();
  const [reportsData, setReportsData] = useState(reports);
  const [activeMenu, setActiveMenu] = useState("dashboard");
  const [activeFilter, setActiveFilter] = useState("Semua");
  const [likedReports, setLikedReports] = useState({});
  const [dislikedReports, setDislikedReports] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statsData, setStatsData] = useState({
    total_tugas: "0",
    selesai: "0",
    dikerjakan: "0",
    belum_diambil: "0",
  });
  const [toast, setToast] = useState({ show: false, message: "", type: "" });
  const [loadingSelesai, setLoadingSelesai] = useState(null); // menyimpan id laporan yang sedang diproses
  const [uploadModal, setUploadModal] = useState({ show: false, reportId: null, reportTitle: "" });
  const [catatanText, setCatatanText] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [loadingUpload, setLoadingUpload] = useState(false);
  const [detailModal, setDetailModal] = useState({ show: false, report: null });
  const [historyData, setHistoryData] = useState([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const showToast = (message, type = "success") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: "", type: "" }), 3500);
  };

  const displayStats = [
    { label: "Total Laporan", value: statsData.total_tugas, icon: <ClipboardList size={24} />, color: "blue", desc: "Semua laporan ditugaskan" },
    { label: "Selesai", value: statsData.selesai, icon: <CheckCircle size={24} />, color: "green", desc: "Selesai ditangani" },
    { label: "Dalam Proses", value: statsData.dikerjakan, icon: <Clock size={24} />, color: "orange", desc: "Sedang dikerjakan" },
    { label: "Belum Diambil", value: statsData.belum_diambil, icon: <XCircle size={24} />, color: "red", desc: "Menunggu diambil" },
  ];

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const [laporanRes, statsRes] = await Promise.all([
          fetch("/api/laporan"),
          fetch("/api/laporan/stats")
        ]);

        const laporanData = await laporanRes.json();
        const statsJson = await statsRes.json();

        if (Array.isArray(laporanData)) {
          const mappedData = laporanData.map((item) => ({
            id: item.id_laporan,
            title: item.judul_laporan,
            description: item.judul_laporan,
            category: item.nama_kategori || "Umum",
            location: item.lokasi_alamat,
            date: item.tanggal_laporan
              ? new Date(item.tanggal_laporan).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
              : "Belum ditentukan",
            status: item.status_laporan ? (item.status_laporan.toLowerCase() === "in_progress" || item.status_laporan.toLowerCase() === "diproses" ? "proses" : (item.status_laporan.toLowerCase() === "menunggu" || item.status_laporan.toLowerCase() === "pending" ? "pending" : item.status_laporan.toLowerCase())) : "pending",
            petugas: item.nama_petugas,
            id_petugas: item.id_petugas,
            foto: item.foto || null,
            foto_bukti: item.foto_bukti || null,
            catatan: item.catatan || null,
            likes: Math.floor(Math.random() * 20),
            dislikes: 0,
          }));
          setReportsData(mappedData);

          // Update stats based on the separate API call or manually calculation
          if (statsJson) {
            setStatsData({
              total_tugas: statsJson.total || mappedData.length.toString(),
              selesai: statsJson.selesai || "0",
              dikerjakan: statsJson.diproses || "0",
              belum_diambil: statsJson.menunggu || "0",
            });
          }
        }
      } catch (error) {
        console.error("Gagal mengambil data laporan:", error);
      }
    };
    fetchReports();

    const socket = io(process.env.REACT_APP_API_URL || "http://localhost:5000", {
      auth: { token: token }
    });
    socket.on("new_report", () => {
      setToast({ show: true, message: "Ada laporan baru masuk!", type: "success" });
      setTimeout(() => setToast({ show: false, message: "", type: "" }), 3500);
      fetchReports();
    });

    return () => socket.disconnect();
  }, []);

  useEffect(() => {
    const fetchHistory = async () => {
      if (!user?.id_user) return;
      setLoadingHistory(true);
      try {
        const response = await fetch(`/api/laporan/petugas/${user.id_user}/riwayat`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const data = await response.json();
        if (data.success && Array.isArray(data.data)) {
          const mappedHistory = data.data.map((item) => ({
            id: item.id_laporan,
            title: item.judul_laporan,
            description: item.judul_laporan,
            category: item.nama_kategori || "Umum",
            location: item.lokasi_alamat,
            date: item.tanggal_laporan
              ? new Date(item.tanggal_laporan).toLocaleDateString("id-ID", {
                day: "numeric",
                month: "short",
                year: "numeric",
              })
              : "Belum ditentukan",
            status: item.status_laporan ? item.status_laporan.toLowerCase() : "selesai",
            petugas: item.nama_petugas,
            id_petugas: item.id_petugas,
            foto: item.foto || null,
            foto_bukti: item.foto_bukti || null,
            catatan: item.catatan || null,
            likes: 0,
            dislikes: 0,
          }));
          setHistoryData(mappedHistory);
        }
      } catch (error) {
        console.error("Gagal mengambil riwayat tugas:", error);
      } finally {
        setLoadingHistory(false);
      }
    };

    if (activeMenu === "profil") {
      fetchHistory();
    }
  }, [activeMenu, user?.id_user]);

  const handleLike = (id, e) => {
    e.stopPropagation();
    setLikedReports((prev) => ({ ...prev, [id]: !prev[id] }));
    if (dislikedReports[id]) setDislikedReports((prev) => ({ ...prev, [id]: false }));
  };

  const handleDislike = (id, e) => {
    e.stopPropagation();
    setDislikedReports((prev) => ({ ...prev, [id]: !prev[id] }));
    if (likedReports[id]) setLikedReports((prev) => ({ ...prev, [id]: false }));
  };

  const handleAmbilTugas = async (id, e) => {
    e.stopPropagation();
    try {
      const response = await fetch(`/api/laporan/${id}/ambil`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          id_user: user?.id_user || "USR-PET-001",
        }),
      });

      const data = await response.json();

      if (data.success || response.ok) {
        showToast("Tugas berhasil diambil!", "success");
        setReportsData((prev) =>
          prev.map((report) =>
            report.id === id ? { ...report, status: "proses", petugas: petugasName, id_petugas: user?.id_user || "USR-PET-001" } : report
          )
        );
        setStatsData((prev) => ({
          ...prev,
          belum_diambil: Math.max(0, parseInt(prev.belum_diambil || 0) - 1).toString(),
          dikerjakan: (parseInt(prev.dikerjakan || 0) + 1).toString(),
        }));
      } else {
        showToast(data.message || "Gagal mengambil tugas", "error");
      }
    } catch (error) {
      console.error("Error ambil tugas:", error);
      showToast("Terjadi kesalahan koneksi server.", "error");
    }
  };

  const handleSelesaikanTugas = async (id, e) => {
    e.stopPropagation();
    setLoadingSelesai(id);
    try {
      const response = await fetch(`/api/laporan/${id}/status`, {
        method: "PUT",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({ status_laporan: "selesai" }), // FIXED param name
      });

      const data = await response.json();

      if (data.success || response.ok) {
        setReportsData((prev) =>
          prev.map((report) =>
            report.id === id ? { ...report, status: "selesai" } : report
          )
        );
        setStatsData((prev) => ({
          ...prev,
          dikerjakan: Math.max(0, parseInt(prev.dikerjakan || 0) - 1).toString(),
          selesai: (parseInt(prev.selesai || 0) + 1).toString(),
        }));
        showToast("Status laporan berhasil diubah ke Selesai!", "success");
      } else {
        showToast(data.message || "Gagal update status", "error");
      }
    } catch (error) {
      console.error("Error selesaikan tugas:", error);
      showToast("Terjadi kesalahan koneksi server.", "error");
    } finally {
      setLoadingSelesai(null);
    }
  };

  const handleUploadBukti = async () => {
    if (!selectedFile || !uploadModal.reportId) return;
    setLoadingUpload(true);
    try {
      const formData = new FormData();
      formData.append("foto_bukti", selectedFile);
      formData.append("id_user", user?.id_user || "");
      formData.append("catatan", catatanText);

      const response = await fetch(
        `/api/laporan/${uploadModal.reportId}/bukti-perbaikan`,
        { 
          method: "POST", 
          headers: {
            "Authorization": `Bearer ${token}`
          },
          body: formData 
        }
      );
      const data = await response.json();

      if (data.success || response.ok) {
        showToast("Bukti perbaikan berhasil diunggah!", "success");

        // Update data laporan secara lokal agar tombol langsung hilang & foto + catatan masuk ke detail
        setReportsData((prev) =>
          prev.map((r) =>
            r.id === uploadModal.reportId
              ? { ...r, foto_bukti: data.data?.file_path || "uploaded", catatan: catatanText }
              : r
          )
        );

        setUploadModal({ show: false, reportId: null, reportTitle: "" });
        setPreviewUrl(null);
        setSelectedFile(null);
        setCatatanText("");
      } else {
        showToast(data.message || "Gagal mengunggah foto", "error");
      }
    } catch (error) {
      console.error("Error upload bukti:", error);
      showToast("Terjadi kesalahan koneksi server.", "error");
    } finally {
      setLoadingUpload(false);
    }
  };

  const handleUseMockImage = () => {
    // Buat data base64 gambar PNG 1x1 piksel transparan
    const byteString = atob("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=");
    const ab = new ArrayBuffer(byteString.length);
    const ia = new Uint8Array(ab);
    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i);
    }
    const blob = new Blob([ab], { type: "image/png" });
    const file = new File([blob], "bukti_mock.png", { type: "image/png" });

    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const filteredReports = reportsData.filter((r) => {
    const matchStatus = activeFilter === "Semua" || r.status === activeFilter.toLowerCase();
    const matchSearch =
      r.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchStatus && matchSearch;
  });

  const today = new Date().toLocaleDateString("id-ID", {
    weekday: "long", day: "numeric", month: "long", year: "numeric",
  });

  return (
    <div className="petugas-dashboard">
      {/* Sidebar */}
      <aside className="petugas-sidebar">
        <div className="logo-container">
          <span className="logo-text">LaporKota</span>
        </div>

        <span className="menu-section-label">Navigasi</span>
        <nav className="menu">
          {menuItems.map((item) => (
            <button
              key={item.key}
              className={`menu-item ${activeMenu === item.key ? "active" : ""}`}
              onClick={() => setActiveMenu(item.key)}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}

          <div className="menu-divider" />

          <button className="menu-item logout" onClick={onLogout}>
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </nav>

        <div className="petugas-sidebar-footer">
          <div className="petugas-sidebar-user">
            <div className="petugas-sidebar-avatar">{petugasInitials}</div>
            <div className="petugas-sidebar-user-info">
              <div className="petugas-sidebar-user-name">{petugasName}</div>
              <div className="petugas-sidebar-user-role">Petugas</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="petugas-main-content">
        {/* Topbar */}
        <header className="petugas-topbar">
          <div className="petugas-topbar-left">
            <h1>Dashboard</h1>
            <p>{today}</p>
          </div>

          <div className="petugas-topbar-right">
            <div className="petugas-search-box">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                placeholder="Cari laporan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="petugas-topbar-actions">
              <button className="icon-btn" title="Notifikasi">
                <Bell size={17} />
                <span className="notif-dot" />
              </button>
              <div className="user-chip">
                <div className="user-avatar-sm">{petugasInitials}</div>
                <span className="user-name">{petugasName.split(" ")[0]}</span>
              </div>
            </div>
          </div>
        </header>

        {/* Stats Cards */}
        {activeMenu === "dashboard" && (
          <div className="stats-grid">
            {displayStats.map((stat, i) => (
              <div className={`dashboard-summary-card ${stat.color}`} key={i}>
                <span className="summary-icon">
                  {stat.icon}
                </span>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
                <small>{stat.desc}</small>
              </div>
            ))}
          </div>
        )}

        {/* Hero Banner */}
        {activeMenu === "dashboard" && (
          <section className="hero-box">
            <div className="hero-content">
              <div className="hero-text">
                <h2>Selamat Datang, {petugasName.split(" ")[0]}!</h2>
                <p>
                  Pantau dan kelola laporan warga secara real-time. Ada{" "}
                  <strong>{statsData.belum_diambil} laporan</strong> yang menunggu tindakan hari ini.
                </p>
                <button className="hero-btn" onClick={() => setActiveMenu("laporan")}>Lihat Laporan Baru →</button>
              </div>
            </div>
          </section>
        )}

        {/* Content Grid */}
        <div className={`content-grid ${activeMenu === "laporan" ? "full-width" : ""}`}>
          {activeMenu !== "profil" ? (
            /* Report List */
            <section className="report-section">
              <div className="section-header">
                <h2>Daftar Laporan</h2>
                <button className="view-all">
                  Lihat Semua <ChevronRight size={14} />
                </button>
              </div>

              {/* Filter Tabs */}
              <div className="filter-tabs">
                {filterTabs.map((tab) => (
                  <button
                    key={tab}
                    className={`filter-tab ${activeFilter === tab ? "active" : ""}`}
                    onClick={() => setActiveFilter(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="report-list">
                {filteredReports.length === 0 ? (
                  <div className="empty-state">
                    <FileText size={36} />
                    <p>Tidak ada laporan yang cocok.</p>
                  </div>
                ) : (
                  filteredReports.map((report) => (
                    <div className="report-card" key={report.id}>
                      <div className="report-header">
                        <div className="report-info">
                          <div className="report-meta">
                            <span className="report-category">{report.category}</span>
                            <span className="report-date">
                              <Clock size={11} /> {report.date}
                            </span>
                          </div>
                          <h3>{report.title}</h3>
                          <p>{report.description}</p>
                          {report.status !== "pending" && (
                            <div className="report-assignee">
                              <User size={12} /> Ditangani oleh: <strong>{report.petugas || "Petugas Lain"}</strong>
                            </div>
                          )}
                        </div>
                        <span className={`status-badge ${report.status}`}>
                          {statusLabel[report.status] || report.status.charAt(0).toUpperCase() + report.status.slice(1)}
                        </span>
                      </div>

                      <div className="report-footer">
                        <div className="report-location">
                          <MapPin size={12} />
                          {report.location}
                        </div>
                        <div className="report-actions-row">
                          <div className="reaction-group">
                            <button
                              className={`reaction-btn ${likedReports[report.id] ? "liked" : ""}`}
                              onClick={(e) => handleLike(report.id, e)}
                            >
                              <ThumbsUp size={13} />
                              {report.likes + (likedReports[report.id] ? 1 : 0)}
                            </button>
                            <button
                              className={`reaction-btn ${dislikedReports[report.id] ? "disliked" : ""}`}
                              onClick={(e) => handleDislike(report.id, e)}
                            >
                              <ThumbsDown size={13} />
                              {report.dislikes + (dislikedReports[report.id] ? 1 : 0)}
                            </button>
                          </div>
                          {report.status === "pending" && !report.id_petugas && (
                            <button className="take-task-btn" onClick={(e) => handleAmbilTugas(report.id, e)}>
                              <Briefcase size={13} /> Ambil Tugas
                            </button>
                          )}
                          {report.status === "proses" && report.id_petugas === user?.id_user && (
                            <button
                              className="selesai-btn"
                              onClick={(e) => handleSelesaikanTugas(report.id, e)}
                              disabled={loadingSelesai === report.id}
                            >
                              <CheckCircle2 size={13} />
                              {loadingSelesai === report.id ? "Menyimpan..." : "Selesaikan"}
                            </button>
                          )}
                          {report.status === "selesai" && !report.foto_bukti && report.id_petugas === user?.id_user && (
                            <button
                              className="upload-bukti-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                setUploadModal({ show: true, reportId: report.id, reportTitle: report.title });
                              }}
                            >
                              <Upload size={13} /> Unggah Bukti
                            </button>
                          )}
                          <button
                            className="detail-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              setDetailModal({ show: true, report });
                            }}
                          >
                            Detail <ChevronRight size={13} />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          ) : (
            <section className="profile-section" style={{ width: "100%" }}>
              <div className="section-header">
                <h2>Profil Petugas</h2>
              </div>

              {/* Profile Card */}
              <div className="profile-card">
                <div className="profile-avatar-lg">{petugasInitials}</div>
                <div className="profile-details">
                  <span className="profile-role">Petugas Lapangan</span>
                  <h3>{petugasName}</h3>
                  <p className="profile-email">
                    <User size={13} style={{ marginRight: 4 }} /> ID Petugas: {user?.id_user || "USR-PET-001"}
                  </p>
                </div>
                <div className="profile-stats-container">
                  <div className="profile-stat-box">
                    <div className="profile-stat-num">{historyData.length}</div>
                    <div className="profile-stat-title">Tugas Sukses</div>
                  </div>
                </div>
              </div>

              {/* History Tasks Section */}
              <div className="history-section">
                <h3>Riwayat Tugas Sukses</h3>
                {loadingHistory ? (
                  <div className="empty-state">
                    <p>Memuat riwayat tugas...</p>
                  </div>
                ) : historyData.length === 0 ? (
                  <div className="empty-state">
                    <FileText size={36} />
                    <p>Belum ada riwayat tugas yang selesai dikerjakan.</p>
                  </div>
                ) : (
                  <div className="history-list">
                    {historyData.map((item) => (
                      <div className="history-card" key={item.id}>
                        <div className="history-header">
                          <div className="history-meta">
                            <span className="report-category">{item.category}</span>
                            <span className="history-date">
                              <Clock size={11} style={{ marginRight: 4 }} /> Selesai: {item.date}
                            </span>
                          </div>
                          <span className="status-badge selesai">Selesai</span>
                        </div>

                        <h4 className="history-title">{item.title}</h4>

                        <div className="history-location">
                          <MapPin size={12} style={{ marginRight: 4 }} /> {item.location}
                        </div>

                        {/* Actions Row */}
                        <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                          <button
                            className="detail-btn"
                            onClick={() => setDetailModal({ show: true, report: item })}
                          >
                            Detail <ChevronRight size={13} />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Toast Notification */}
      {toast.show && (
        <div className={`toast-notif toast-${toast.type}`}>
          <div className="toast-notif-icon">
            {toast.type === "success" ? <CheckCircle size={16} /> : <XCircle size={16} />}
          </div>
          <span>{toast.message}</span>
          <div className="toast-notif-bar" />
        </div>
      )}
      {/* Modal Detail Laporan */}
      {detailModal.show && detailModal.report && (
        <div className="modal-overlay" onClick={() => setDetailModal({ show: false, report: null })}>
          <div className="modal-box" style={{ maxWidth: 520, backgroundColor: "#ffffff", opacity: 1 }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <div>
                  <h3>Detail Laporan</h3>
                  <p className="modal-subtitle">{detailModal.report.title}</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => setDetailModal({ show: false, report: null })}>✕</button>
            </div>

            <div className="modal-body" style={{ gap: 14, maxHeight: "75vh", overflowY: "auto" }}>
              {/* Info Rows */}
              <div className="detail-info-grid">
                <div className="detail-info-row">
                  <span className="detail-info-label">Kategori</span>
                  <span className="detail-info-value">{detailModal.report.category}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Lokasi</span>
                  <span className="detail-info-value">{detailModal.report.location}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Tanggal</span>
                  <span className="detail-info-value">{detailModal.report.date}</span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Status</span>
                  <span className={`status-badge ${detailModal.report.status}`} style={{ fontSize: 11 }}>
                    {statusLabel[detailModal.report.status] || detailModal.report.status.charAt(0).toUpperCase() + detailModal.report.status.slice(1)}
                  </span>
                </div>
                <div className="detail-info-row">
                  <span className="detail-info-label">Ditangani oleh</span>
                  <span className="detail-info-value">
                    {detailModal.report.petugas || <em style={{ color: '#94a3b8' }}>Belum diambil</em>}
                  </span>
                </div>
              </div>

              {/* Foto Laporan Warga */}
              <div className="detail-bukti-section" style={{ marginTop: "12px" }}>
                <p className="detail-bukti-label" style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "6px" }}>Foto Laporan Warga</p>
                {detailModal.report.foto ? (
                  <img
                    src={detailModal.report.foto.startsWith("http") ? detailModal.report.foto : `http://localhost:5000${detailModal.report.foto}`}
                    alt="Foto Laporan"
                    className="detail-bukti-img"
                    style={{ width: "100%", maxHeight: "240px", objectFit: "cover", borderRadius: "8px", border: "1px solid var(--border)" }}
                  />
                ) : (
                  <div className="detail-bukti-empty" style={{ height: "140px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc", borderRadius: "8px", border: "1.5px dashed var(--border)", color: "var(--text-muted)", fontSize: "12px", textAlign: "center" }}>
                    <p>Tidak ada foto laporan</p>
                  </div>
                )}
              </div>

              {/* Catatan Perbaikan Petugas */}
              {detailModal.report.status === "selesai" && (
                <div className="detail-catatan-section" style={{
                  background: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                  borderRadius: "8px",
                  padding: "12px 14px",
                  marginTop: "4px"
                }}>
                  <p style={{ margin: 0, fontSize: "11px", fontWeight: "700", color: "#166534", textTransform: "uppercase", letterSpacing: "0.5px" }}>Catatan Perbaikan Petugas</p>
                  <p style={{ margin: "6px 0 0 0", fontSize: "13px", color: "#14532d", lineHeight: "1.5" }}>
                    {detailModal.report.catatan || <em style={{ color: "#86efac" }}>Tidak ada catatan tertulis dari petugas.</em>}
                  </p>
                </div>
              )}

              {/* Foto Bukti Perbaikan */}
              <div className="detail-bukti-section" style={{ marginTop: "12px" }}>
                <p className="detail-bukti-label" style={{ fontSize: "13px", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "6px" }}>Foto Bukti Perbaikan</p>
                {detailModal.report.foto_bukti ? (
                  <img
                    src={`${detailModal.report.foto_bukti}`}
                    alt="Bukti Perbaikan"
                    className="detail-bukti-img"
                    style={{ width: "100%", height: "240px", objectFit: "cover", borderRadius: "8px", border: "1px solid var(--border)" }}
                  />
                ) : (
                  <div className="detail-bukti-empty" style={{ height: "140px", display: "flex", alignItems: "center", justifyContent: "center", background: "#f8fafc", borderRadius: "8px", border: "1.5px dashed var(--border)", color: "var(--text-muted)", fontSize: "12px", textAlign: "center" }}>
                    <p>Belum ada foto bukti perbaikan</p>
                  </div>
                )}
              </div>
            </div>

            <div className="modal-footer">
              <button className="modal-cancel-btn" onClick={() => setDetailModal({ show: false, report: null })}>Tutup</button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Upload Bukti Perbaikan */}
      {uploadModal.show && (
        <div className="modal-overlay" onClick={() => {
          setUploadModal({ show: false, reportId: null, reportTitle: "" });
          setPreviewUrl(null);
          setSelectedFile(null);
          setCatatanText("");
        }}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div className="modal-title-group">
                <div>
                  <h3>Unggah Foto Bukti Perbaikan</h3>
                  <p className="modal-subtitle">{uploadModal.reportTitle}</p>
                </div>
              </div>
              <button className="modal-close-btn" onClick={() => {
                setUploadModal({ show: false, reportId: null, reportTitle: "" });
                setPreviewUrl(null);
                setSelectedFile(null);
                setCatatanText("");
              }}>✕</button>
            </div>

            <div className="modal-body" style={{ gap: 14 }}>
              {/* Area Pilih Foto */}
              <label className="upload-area" htmlFor="file-input">
                {previewUrl ? (
                  <img src={previewUrl} alt="Preview" className="upload-preview-img" />
                ) : (
                  <div className="upload-placeholder">
                    <Upload size={32} />
                    <p>Klik untuk memilih foto</p>
                    <span>Format JPG, PNG • Maks. 5MB</span>
                  </div>
                )}
              </label>
              <input
                id="file-input"
                type="file"
                accept="image/jpeg,image/png,image/jpg"
                style={{
                  position: "absolute",
                  width: "1px",
                  height: "1px",
                  padding: "0",
                  margin: "-1px",
                  overflow: "hidden",
                  clip: "rect(0, 0, 0, 0)",
                  border: "0",
                }}
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    if (file.size > 5 * 1024 * 1024) {
                      showToast("Ukuran file maksimal 5MB!", "error");
                      return;
                    }
                    setSelectedFile(file);
                    setPreviewUrl(URL.createObjectURL(file));
                  }
                }}
              />
              {previewUrl && (
                <button className="modal-ganti-btn" onClick={() => {
                  setPreviewUrl(null);
                  setSelectedFile(null);
                  document.getElementById("file-input").value = "";
                }}>Ganti Foto</button>
              )}
              {!previewUrl && (
                <button
                  id="mock-upload-btn"
                  type="button"
                  onClick={handleUseMockImage}
                  style={{
                    position: "absolute",
                    top: "10px",
                    left: "10px",
                    width: "24px",
                    height: "24px",
                    opacity: "0.01",
                    backgroundColor: "transparent",
                    border: "none",
                    padding: 0,
                    margin: 0,
                    cursor: "pointer",
                    zIndex: 9999,
                  }}
                >
                  Simulasi
                </button>
              )}

              {/* Input Catatan Perbaikan */}
              <div className="catatan-input-group" style={{ display: "flex", flexDirection: "column", gap: "6px", width: "100%" }}>
                <label htmlFor="catatan-text" style={{ fontSize: "12px", fontWeight: "600", color: "var(--text-secondary)" }}>Catatan Hasil Perbaikan</label>
                <textarea
                  id="catatan-text"
                  className="catatan-textarea"
                  placeholder="Jelaskan tindakan perbaikan yang telah dilakukan secara detail..."
                  value={catatanText}
                  onChange={(e) => setCatatanText(e.target.value)}
                  style={{
                    width: "100%",
                    height: "80px",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid var(--border)",
                    fontSize: "13px",
                    resize: "none",
                    fontFamily: "inherit"
                  }}
                />
              </div>
            </div>

            <div className="modal-footer">
              <button className="modal-cancel-btn" onClick={() => {
                setUploadModal({ show: false, reportId: null, reportTitle: "" });
                setPreviewUrl(null);
                setSelectedFile(null);
                setCatatanText("");
              }}>Batal</button>
              <button
                className="modal-submit-btn"
                disabled={!selectedFile || loadingUpload}
                onClick={handleUploadBukti}
              >
                <Upload size={14} /> {loadingUpload ? "Mengunggah..." : "Kirim Bukti"}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
