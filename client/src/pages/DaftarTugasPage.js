import React, { useEffect, useMemo, useState } from "react";
import "./DaftarTugasPage.css";
import TaskCard from "../components/TaskCard";
import { getAllLaporan, ambilTugas } from "../services/laporanService";

function DaftarTugasPage() {
  const [laporanList, setLaporanList] = useState([]);
  const [statistik, setStatistik] = useState({
    total_tugas: 0,
    belum_diambil: 0,
    dikerjakan: 0,
    selesai: 0,
  });
  const [filter, setFilter] = useState("semua");
  const [loading, setLoading] = useState(true);

  const idUserPetugas = "USR-PETUGAS-001";

  const fetchData = async () => {
    try {
      setLoading(true);
      const result = await getAllLaporan();

      if (result.success) {
        setLaporanList(result.data || []);
        setStatistik(result.statistik || {});
      }
    } catch (error) {
      console.error("Gagal ambil data:", error);
      alert("Gagal mengambil data laporan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAmbilTugas = async (idLaporan) => {
    try {
      const result = await ambilTugas(idLaporan, idUserPetugas);
      alert(result.message);

      if (result.success) {
        fetchData();
      }
    } catch (error) {
      console.error(error);
      alert("Terjadi kesalahan saat mengambil tugas");
    }
  };

  const filteredData = useMemo(() => {
    if (filter === "todo") {
      return laporanList.filter((item) => item.status_laporan === "todo");
    }

    if (filter === "in_progress") {
      return laporanList.filter((item) => item.status_laporan === "in_progress");
    }

    if (filter === "selesai") {
      return laporanList.filter((item) => item.status_laporan === "selesai");
    }

    return laporanList;
  }, [filter, laporanList]);

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">LOGO</div>

        <nav className="sidebar-menu">
          <button className="menu-item">Dashboard</button>
          <button className="menu-item active">Daftar Tugas</button>
          <button className="menu-item">Laporan</button>
        </nav>

        <div className="sidebar-footer">
          <button className="menu-item logout">Logout</button>
        </div>
      </aside>

      <main className="main-section">
        <div className="topbar">
          <input type="text" placeholder="Cari tugas laporan..." className="search-input" />
          <div className="user-box">
            <div className="avatar">RS</div>
            <span>Rafayel Salihin</span>
          </div>
        </div>

        <div className="content">
          <h1>Dashboard Petugas</h1>

          <div className="summary-grid">
            <div className="summary-card border-teal">
              <p>TOTAL TUGAS</p>
              <h2>{statistik.total_tugas || 0}</h2>
              <span>Bulan ini</span>
            </div>

            <div className="summary-card border-orange">
              <p>BELUM DIAMBIL</p>
              <h2>{statistik.belum_diambil || 0}</h2>
              <span>Menunggu petugas</span>
            </div>

            <div className="summary-card border-red">
              <p>DIKERJAKAN</p>
              <h2>{statistik.dikerjakan || 0}</h2>
              <span>Dalam penanganan</span>
            </div>

            <div className="summary-card border-green">
              <p>SELESAI</p>
              <h2>{statistik.selesai || 0}</h2>
              <span>Sudah ditangani</span>
            </div>
          </div>

          <div className="section-header">
            <h2>Daftar Tugas Laporan</h2>

            <div className="tabs">
              <button className={filter === "semua" ? "tab active" : "tab"} onClick={() => setFilter("semua")}>
                Semua
              </button>
              <button className={filter === "todo" ? "tab active" : "tab"} onClick={() => setFilter("todo")}>
                To Do
              </button>
              <button className={filter === "in_progress" ? "tab active" : "tab"} onClick={() => setFilter("in_progress")}>
                In Progress
              </button>
              <button className={filter === "selesai" ? "tab active" : "tab"} onClick={() => setFilter("selesai")}>
                Selesai
              </button>
            </div>
          </div>

          {loading ? (
            <p>Loading...</p>
          ) : filteredData.length === 0 ? (
            <p>Tidak ada tugas laporan.</p>
          ) : (
            <div className="task-list">
              {filteredData.map((item) => (
                <TaskCard key={item.id_laporan} item={item} onAmbilTugas={handleAmbilTugas} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default DaftarTugasPage;