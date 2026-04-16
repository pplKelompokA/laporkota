import React from 'react';
import ReportCard from '../components/ReportCard';
import './UserDashboard.css';

const UserDashboard = () => {
  const dummyReports = [
    {
      id: 1,
      title: 'Text',
      description: 'Text TextTextTextTextTextTextText'
    },
    {
      id: 2,
      title: 'Text',
      description: 'Text TextTextTextTextTextTextText'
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
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;
