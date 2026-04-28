import React, { useEffect, useState } from 'react';

const ReportList = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [locationStatus, setLocationStatus] = useState("Mencari lokasi Anda...");

  useEffect(() => {
    // Fungsi untuk fetch data ke API
    const fetchReports = async (lat = null, lng = null) => {
      try {
        let url = 'http://localhost:3000/api/laporan';
        if (lat && lng) {
          url += `?lat=${lat}&lng=${lng}`;
          setLocationStatus("Menampilkan laporan di sekitar Anda");
        } else {
          setLocationStatus("Akses lokasi ditolak. Menampilkan semua laporan.");
        }

        const response = await fetch(url);
        const data = await response.json();
        setReports(data);
      } catch (err) {
        console.error("Error fetching data", err);
      } finally {
        setLoading(false);
      }
    };

    // Meminta akses lokasi dari browser pengguna
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          fetchReports(position.coords.latitude, position.coords.longitude);
        },
        (error) => {
          console.warn("Izin lokasi ditolak atau gagal.", error);
          fetchReports(); // Fallback: ambil semua laporan tanpa filter jarak
        }
      );
    } else {
      fetchReports();
    }
  }, []);

  if (loading) return <div className="loading">Memuat data...</div>;

  return (
    <div className="report-container">
      <div className="report-header">
        <div>
          <h2 className="report-title">Daftar Laporan</h2>
          <p className="report-subtitle">{locationStatus}</p>
        </div>
        <button className="btn-primary">+ Buat Laporan</button>
      </div>

      <div className="table-wrapper">
        <table className="report-table">
          <thead>
            <tr>
              <th>Judul Laporan</th>
              <th>Kategori</th>
              <th>Status</th>
              <th>Jarak</th>
              <th>Pelapor</th>
              <th>Tanggal</th>
            </tr>
          </thead>
          <tbody>
            {reports.map((report) => (
              <tr key={report.id_laporan}>
                <td className="fw-bold">{report.judul_laporan}</td>
                <td><span className="badge badge-blue">{report.nama_kategori || 'Umum'}</span></td>
                <td><span className={`badge badge-${report.status_laporan === 'Dilaporkan' ? 'yellow' : 'green'}`}>{report.status_laporan}</span></td>
                <td>{report.jarak_km ? `${parseFloat(report.jarak_km).toFixed(2)} KM` : '-'}</td>
                <td>{report.pelapor}</td>
                <td>{new Date(report.created_at).toLocaleDateString('id-ID')}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportList;