import React from 'react';
import { Search } from 'lucide-react';
import './TopBar.css';

const TopBar = () => {
  return (
    <div className="topbar">
      <div className="search-container">
        <Search size={18} className="search-icon" />
        <input type="text" placeholder="Search..." className="search-input" />
      </div>
    </div>
  );
};

export default TopBar;
