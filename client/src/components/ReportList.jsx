import React, { useEffect, useState } from 'react';

const ReportList = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/laporan');
        if (!response.ok) {
          throw new Error('Gagal mengambil data laporan');
        }
        const data = await response.json();
        setReports(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (loading) return <div className="text-center p-4">Memuat daftar laporan...</div>;
  if (error) return <div className="text-center text-red-500 p-4">{error}</div>;

  return (
    <div className="max-w-4xl mx-auto p-4">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Daftar Laporan Umum</h2>
      {reports.length === 0 ? (
        <p className="text-gray-500">Belum ada laporan yang tersedia.</p>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {reports.map((report) => (
            <div key={report.id_laporan} className="border border-gray-200 rounded-lg p-4 shadow-sm hover:shadow-md transition-shadow bg-white">
              <div className="flex justify-between items-start mb-2">
                <span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded">
                  {report.nama_kategori || 'Umum'}
                </span>
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded ${
                  report.status_laporan === 'Dilaporkan' ? 'bg-yellow-100 text-yellow-800' :
                  report.status_laporan === 'Diverifikasi' ? 'bg-indigo-100 text-indigo-800' :
                  report.status_laporan === 'Selesai' ? 'bg-green-100 text-green-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {report.status_laporan}
                </span>
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">{report.judul_laporan}</h3>
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">
                {report.lokasi_alamat ? `Lokasi: ${report.lokasi_alamat}` : 'Lokasi tidak disertakan'}
              </p>
              <div className="flex justify-between items-center text-xs text-gray-500 mt-4 border-t pt-2">
                <span>Pelapor: {report.pelapor}</span>
                <span>{new Date(report.created_at).toLocaleDateString('id-ID')}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReportList;
