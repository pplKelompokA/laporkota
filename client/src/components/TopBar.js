import React, { useState, useRef, useEffect } from 'react';
import { Search, ChevronDown, User, Settings, LogOut, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import './TopBar.css';

// Ambil inisial dari nama (misal "Budi Santoso" → "BS")
const getInitials = (nama = '') => {
  return nama
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');
};

const TopBar = ({ pageTitle = 'Dashboard', showSearch = true }) => {
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Baca user dari localStorage (disimpan saat login)
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUser = {
    nama:     storedUser.nama     || 'Pengguna',
    role:     storedUser.role     || 'Warga',
    email:    storedUser.email    || '',
    initials: getInitials(storedUser.nama || 'P'),
  };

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

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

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
              <span className="avatar-initials">{currentUser.initials}</span>
            </div>
            <div className="profile-info">
              <span className="profile-name">{currentUser.nama}</span>
              <span className="profile-role">{currentUser.role}</span>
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
                  <span>{currentUser.initials}</span>
                </div>
                <div>
                  <p className="dropdown-name">{currentUser.nama}</p>
                  <p className="dropdown-wa">
                    <Mail size={11} /> {currentUser.email || '-'}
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

              <button className="dropdown-item danger" id="dropdown-logout" onClick={handleLogout}>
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
