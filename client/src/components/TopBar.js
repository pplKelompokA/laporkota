import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, User, Settings, LogOut, MapPin } from 'lucide-react';
import './TopBar.css';

// Dummy user data
const dummyUser = {
  name: 'Budi Santoso',
  role: 'Warga',
  initials: 'BS',
  wa: '08123456789',
};

const TopBar = ({ pageTitle = 'Dashboard', showSearch = true }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="topbar">
      {/* Page Title */}
      <div className="topbar-title">
        <h1 className="page-title">{pageTitle}</h1>
      </div>

      {/* Search */}
      {showSearch && (
        <div className="search-container">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Cari laporan..."
            className="search-input"
            id="topbar-search"
          />
        </div>
      )}

      {/* Right Section */}
      <div className="topbar-right">
        {/* Profile Avatar Dropdown */}
        <div className="profile-wrapper" ref={dropdownRef}>
          <button
            id="profile-avatar-btn"
            className="profile-avatar-btn"
            onClick={() => setDropdownOpen((prev) => !prev)}
            aria-expanded={dropdownOpen}
            aria-label="Menu profil"
          >
            <div className="avatar-circle">
              <span className="avatar-initials">{dummyUser.initials}</span>
            </div>
            <div className="profile-info">
              <span className="profile-name">{dummyUser.name}</span>
              <span className="profile-role">{dummyUser.role}</span>
            </div>
            <ChevronDown
              size={16}
              className={`chevron-icon ${dropdownOpen ? 'open' : ''}`}
            />
          </button>

          {/* Dropdown Menu */}
          {dropdownOpen && (
            <div className="profile-dropdown" id="profile-dropdown-menu">
              {/* User Info Header */}
              <div className="dropdown-user-info">
                <div className="dropdown-avatar">
                  <span>{dummyUser.initials}</span>
                </div>
                <div>
                  <p className="dropdown-name">{dummyUser.name}</p>
                  <p className="dropdown-wa">
                    <MapPin size={11} /> {dummyUser.wa}
                  </p>
                </div>
              </div>

              <div className="dropdown-divider" />

              {/* Menu Items */}
              <button className="dropdown-item" id="dropdown-profile">
                <User size={15} />
                <span>Profil Saya</span>
              </button>
              <button className="dropdown-item" id="dropdown-settings">
                <Settings size={15} />
                <span>Pengaturan</span>
              </button>

              <div className="dropdown-divider" />

              <button className="dropdown-item danger" id="dropdown-logout">
                <LogOut size={15} />
                <span>Keluar</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default TopBar;
