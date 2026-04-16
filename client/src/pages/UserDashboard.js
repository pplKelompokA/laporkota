import React from 'react';
import ReportCard from '../components/ReportCard';
import './UserDashboard.css';

const UserDashboard = () => {
  const dummyReports = [
    {
      id: 1,
      title: 'Jalan Berlubang di Jl. Sudirman',
      description: 'Terdapat lubang besar di tengah jalan yang sangat membahayakan pengendara.',
      date: '14 April 2025'
    },
    {
      id: 2,
      title: 'Lampu Jalan Mati di Gang Mawar',
      description: 'Lampu penerangan jalan sudah mati sejak seminggu yang lalu dan belum diperbaiki.',
      date: '15 April 2025'
    }
  ];

  return (
    <div className="dashboard-container">
      {/* Top Hero Widget Area */}
      <div className="dashboard-hero-widget"></div>

      {/* Reports List Section */}
      <div className="dashboard-section">
        <h2 className="section-title">Daftar Laporan</h2>
        <div className="reports-list">
          {dummyReports.map((report) => (
            <ReportCard 
              key={report.id}
              title={report.title}
              description={report.description}
              date={report.date}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
