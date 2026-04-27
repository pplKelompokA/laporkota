import React, { useState, useEffect } from "react";
import "./Dashboard.css";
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
  Clock,
  XCircle,
  TrendingUp,
  TrendingDown,
  MapPin,
  ChevronRight,
  Briefcase,
  User,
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

const activities = [
  { id: 1, color: "green", text: "Laporan #0023 berhasil diselesaikan", time: "5 menit lalu" },
  { id: 2, color: "blue", text: "Laporan baru diterima: Jalan Berlubang", time: "1 jam lalu" },
  { id: 3, color: "yellow", text: "Laporan #0019 sedang dalam proses", time: "3 jam lalu" },
  { id: 4, color: "red", text: "Laporan #0015 ditolak oleh admin", time: "1 hari lalu" },
  { id: 5, color: "green", text: "Laporan #0012 telah diverifikasi", time: "2 hari lalu" },
];

const categories = [
  { name: "Infrastruktur", count: 38, total: 80, color: "#3b82f6" },
  { name: "Kebersihan", count: 26, total: 80, color: "#10b981" },
  { name: "Penerangan", count: 9, total: 80, color: "#f59e0b" },
  { name: "Drainase", count: 7, total: 80, color: "#ef4444" },
];

const menuItems = [
  { icon: <LayoutDashboard size={18} />, label: "Dashboard", key: "dashboard" },
  { icon: <FileText size={18} />, label: "Laporan", key: "laporan" },
];



const filterTabs = ["Semua", "Pending", "Proses", "Selesai", "Ditolak"];

const statusLabel = { pending: "Pending", proses: "Diproses", selesai: "Selesai", ditolak: "Ditolak" };

export default function Dashboard() {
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

  const displayStats = [
    { label: "Total Laporan", value: statsData.total_tugas, change: "+12%", up: true, icon: <ClipboardList size={20} />, color: "blue" },
    { label: "Selesai", value: statsData.selesai, change: "+8%", up: true, icon: <CheckCircle size={20} />, color: "green" },
    { label: "Dalam Proses", value: statsData.dikerjakan, change: "+3%", up: true, icon: <Clock size={20} />, color: "yellow" },
    { label: "Belum Diambil", value: statsData.belum_diambil, change: "-", up: false, icon: <XCircle size={20} />, color: "red" },
  ];

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/laporan");
        const json = await response.json();
        if (json.success) {
          const mappedData = json.data.map((item) => ({
            id: item.id_laporan,
            title: item.judul_laporan,
            description: item.judul_laporan, // Fallback since DB has no description
            category: item.nama_kategori || "Umum",
            location: item.lokasi_alamat,
            date: item.tanggal_laporan
              ? new Date(item.tanggal_laporan).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                })
              : "Belum ditentukan",
            status: item.status_laporan === "in_progress" ? "proses" : item.status_laporan,
            petugas: item.nama_petugas,
            likes: Math.floor(Math.random() * 20), // Dummy likes
            dislikes: 0,
          }));
          setReportsData(mappedData);
          if (json.statistik) {
            setStatsData(json.statistik);
          }
        }
      } catch (error) {
        console.error("Gagal mengambil data laporan:", error);
      }
    };
    fetchReports();
  }, []);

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
      const response = await fetch(`http://localhost:5000/api/laporan/${id}/ambil`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id_user: "USR-PET-001", // ID Petugas yang ada di database baru
        }),
      });

      const data = await response.json();

      if (data.success) {
        alert("Berhasil: " + data.message);
        setReportsData((prev) =>
          prev.map((report) =>
            report.id === id ? { ...report, status: "proses", petugas: "Rafayel Salihin" } : report
          )
        );
        // Update stats instantly
        setStatsData((prev) => ({
          ...prev,
          belum_diambil: (parseInt(prev.belum_diambil) - 1).toString(),
          dikerjakan: (parseInt(prev.dikerjakan) + 1).toString(),
        }));
      } else {
        alert("Gagal: " + data.message);
      }
    } catch (error) {
      console.error("Error ambil tugas:", error);
      alert("Terjadi kesalahan koneksi server.");
    }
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
    <div className="dashboard">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="logo-container">
          <span className="logo-text">L O G O</span>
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

          <button className="menu-item logout">
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="sidebar-avatar">RS</div>
            <div className="sidebar-user-info">
              <div className="sidebar-user-name">Rafayel Salihin</div>
              <div className="sidebar-user-role">Petugas</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="main-content">
        {/* Topbar */}
        <header className="topbar">
          <div className="topbar-left">
            <h1>Dashboard</h1>
            <p>{today}</p>
          </div>

          <div className="topbar-right">
            <div className="search-box">
              <Search size={15} className="search-icon" />
              <input
                type="text"
                placeholder="Cari laporan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>

            <div className="topbar-actions">
              <button className="icon-btn" title="Notifikasi">
                <Bell size={17} />
                <span className="notif-dot" />
              </button>
              <div className="user-chip">
                <div className="user-avatar-sm">RS</div>
                <span className="user-name">Rafayel</span>
              </div>
            </div>
          </div>
        </header>

        {/* Stats Cards */}
        {activeMenu === "dashboard" && (
          <div className="stats-grid">
            {displayStats.map((stat, i) => (
              <div className="stat-card" key={i}>
                <div className="stat-header">
                  <div className={`stat-icon ${stat.color}`}>{stat.icon}</div>
                  <span className={`stat-change ${stat.up ? "up" : "down"}`}>
                    {stat.up ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                    {stat.change}
                  </span>
                </div>
                <div className="stat-value">{stat.value}</div>
                <div className="stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Hero Banner */}
        {activeMenu === "dashboard" && (
          <section className="hero-box">
            <div className="hero-content">
              <div className="hero-text">
                <h2>Selamat Datang, Rafayel!</h2>
                <p>
                  Pantau dan kelola laporan warga secara real-time. Ada{" "}
                  <strong>12 laporan baru</strong> yang menunggu tindakan hari ini.
                </p>
                <button className="hero-btn">Lihat Laporan Baru →</button>
              </div>
            </div>
          </section>
        )}

        {/* Content Grid */}
        <div className={`content-grid ${activeMenu === "laporan" ? "full-width" : ""}`}>
          {/* Report List */}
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
                        {statusLabel[report.status]}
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
                        {report.status === "pending" && (
                          <button className="take-task-btn" onClick={(e) => handleAmbilTugas(report.id, e)}>
                            <Briefcase size={13} /> Ambil Tugas
                          </button>
                        )}
                        <button className="detail-btn">
                          Detail <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Right Panel */}
          {activeMenu === "dashboard" && (
            <div className="right-panel">
              {/* Activity */}
              <div className="activity-card">
                <h3>Aktivitas Terbaru</h3>
                <div className="activity-list">
                  {activities.map((act) => (
                    <div className="activity-item" key={act.id}>
                      <div className={`activity-dot ${act.color}`} />
                      <div className="activity-content">
                        <p>{act.text}</p>
                        <span>{act.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Categories */}
              <div className="category-card">
                <h3>Laporan per Kategori</h3>
                <div className="category-list">
                  {categories.map((cat) => (
                    <div className="category-item" key={cat.name}>
                      <div className="category-label">
                        <span>{cat.name}</span>
                        <span>{cat.count} laporan</span>
                      </div>
                      <div className="category-bar">
                        <div
                          className="category-bar-fill"
                          style={{
                            width: `${(cat.count / cat.total) * 100}%`,
                            background: cat.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
