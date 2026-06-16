import React, { useState } from 'react';
import { ThumbsUp, ThumbsDown } from 'lucide-react';
import './ReportCard.css';

const ReportCard = ({ title, description, date }) => {
  const [vote, setVote] = useState(null);

  const handleVote = (type) => {
    setVote(vote === type ? null : type);
  };

  return (
    <div className="report-card">
      <div className="report-card-header">
        <div className="report-title-area">
          <h3 className="report-title">{title}</h3>
          {date && <span className="report-date">{date}</span>}
        </div>
        <div className="report-actions">
          <button 
            className={`vote-btn ${vote === 'up' ? 'active-up' : ''}`}
            onClick={() => handleVote('up')}
          >
            <ThumbsUp size={16} />
          </button>
          <button 
            className={`vote-btn ${vote === 'down' ? 'active-down' : ''}`}
            onClick={() => handleVote('down')}
          >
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
