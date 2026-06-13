import { useEffect, useState } from "react";

function Dashboard() {
  const [laporan, setLaporan] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [kategori, setKategori] = useState("");

  const getLaporan = async () => {
    const params = new URLSearchParams();

    if (search) params.append("search", search);
    if (status) params.append("status", status);
    if (kategori) params.append("kategori", kategori);

    const res = await fetch(`http://localhost:5000/laporan?${params.toString()}`);
    const data = await res.json();
    setLaporan(data);
  };

  useEffect(() => {
    getLaporan();
  }, []);

  const handleReset = async () => {
    setSearch("");
    setStatus("");
    setKategori("");

    const res = await fetch("http://localhost:5000/laporan");
    const data = await res.json();
    setLaporan(data);
  };

  return (
    <div className="dashboard-content">
      <div className="filter-box">
        <input
          type="text"
          placeholder="Cari laporan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="">Semua Status</option>
          <option value="Pending">Pending</option>
          <option value="Valid">Valid</option>
          <option value="Invalid">Invalid</option>
        </select>

        <select value={kategori} onChange={(e) => setKategori(e.target.value)}>
          <option value="">Semua Kategori</option>
          <option value="Infrastruktur">Infrastruktur</option>
          <option value="Fasilitas Umum">Fasilitas Umum</option>
          <option value="Lingkungan">Lingkungan</option>
          <option value="Keamanan">Keamanan</option>
        </select>

        <button onClick={getLaporan}>Terapkan Filter</button>
        <button onClick={handleReset}>Reset Filter</button>
      </div>

      <h2>Laporan Terbaru</h2>

      <table>
        <thead>
          <tr>
            <th>ID</th>
            <th>Judul</th>
            <th>Kategori</th>
            <th>Status</th>
            <th>Tanggal</th>
            <th>Aksi</th>
          </tr>
        </thead>

        <tbody>
          {laporan.length > 0 ? (
            laporan.map((item) => (
              <tr key={item.id}>
                <td>{item.id}</td>
                <td>{item.judul}</td>
                <td>{item.kategori}</td>
                <td>{item.status}</td>
                <td>{item.tanggal}</td>
                <td>
                  <button>Detail</button>
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="6">Tidak ada data laporan</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

export default Dashboard;