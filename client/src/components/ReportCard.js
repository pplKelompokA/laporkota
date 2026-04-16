import React from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import './ReportCard.css';

const ReportCard = ({ title, description }) => {
  return (
    <div className="report-card">
      <div className="report-card-header">
        <h3 className="report-title">{title}</h3>
        <div className="report-actions">
          <button className="vote-btn">
            <ThumbsUp size={16} />
          </button>
          <button className="vote-btn">
            <ThumbsDown size={16} />
          </button>
        </div>
      </div>
      <div className="report-body">
        <p className="report-desc">{description}</p>
      </div>
      <div className="report-footer">
        <button className="view-details-btn">View details</button>
      </div>
    </div>
  );
};

export default ReportCard;
