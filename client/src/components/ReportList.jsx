// laporkota/client/src/components/ReportList.jsx
import React, { useEffect, useState } from 'react';

const ReportList = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/laporan');
        const data = await response.json();
        setReports(data);
      } catch (err) {
        console.error("Gagal ambil data:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchReports();
  }, []);

  if (loading) return <div className="p-8 text-center text-gray-500">Memuatkan data...</div>;

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold text-gray-800">Daftar Laporan</h2>
        <button className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
          + Buat Laporan
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-gray-50 text-gray-600 font-medium border-b border-gray-100">
            <tr>
              <th className="px-4 py-4">Judul Laporan</th>
              <th className="px-4 py-4">Kategori</th>
              <th className="px-4 py-4">Status</th>
              <th className="px-4 py-4">Pelapor</th>
              <th className="px-4 py-4">Tarikh</th>
              <th className="px-4 py-4">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {reports.map((report) => (
              <tr key={report.id_laporan} className="hover:bg-gray-50 transition-colors">
                <td className="px-4 py-4 font-medium text-gray-800">{report.judul_laporan}</td>
                <td className="px-4 py-4">
                   <span className="px-2 py-1 bg-blue-50 text-blue-600 rounded text-xs">{report.nama_kategori}</span>
                </td>
                <td className="px-4 py-4">
                  <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    report.status_laporan === 'Dilaporkan' ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {report.status_laporan}
                  </span>
                </td>
                <td className="px-4 py-4 text-gray-600">{report.pelapor}</td>
                <td className="px-4 py-4 text-gray-500">
                  {new Date(report.created_at).toLocaleDateString('id-ID')}
                </td>
                <td className="px-4 py-4">
                  <button className="text-blue-600 hover:underline font-medium text-xs">Lihat Detail</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ReportList;
