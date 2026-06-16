import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Search, ChevronDown, User, Settings, LogOut, MapPin, Phone } from 'lucide-react';
import './TopBar.css';


const TopBar = ({ pageTitle = 'Dashboard', onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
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
  // Helper untuk merapikan tampilan role
  const formatRole = (role) => {
    if (!role) return 'Warga';
    const r = role.toLowerCase();
    if (r === 'role-03' || r === 'admin' || r === 'r-1') return 'Admin';
    if (r === 'role-02' || r === 'petugas' || r === 'r-2') return 'Petugas';
    return 'Warga';
  };

  return (
    <div className="topbar">
      <div className="topbar-left-group" style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {onToggleSidebar && (
          <button className="menu-btn" onClick={onToggleSidebar} aria-label="Toggle Sidebar">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        )}
        {/* Page Title */}
        <div className="topbar-title">
          <h1 className="page-title">{pageTitle}</h1>
        </div>
      </div>


      {/* Right Section */}
      <div className="topbar-right">
        {!user ? (
          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              onClick={() => navigate('/login')}
              style={{
                background: '#2288a0',
                color: '#fff',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '8px',
                fontWeight: 600,
                cursor: 'pointer'
              }}
            >
              Masuk
            </button>
          </div>
        ) : (
          <div className="profile-wrapper" ref={dropdownRef}>
            <button
              id="profile-avatar-btn"
              className="profile-avatar-btn"
              onClick={() => setDropdownOpen((prev) => !prev)}
              aria-expanded={dropdownOpen}
              aria-label="Menu profil"
            >
              <div className="avatar-circle">
                <span className="avatar-initials">{user?.nama?.charAt(0) || 'U'}</span>
              </div>
              <div className="profile-info">
                <span className="profile-name">{user?.nama || 'User'}</span>
                <span className="profile-role">{formatRole(user?.role)}</span>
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
                    <span>{user?.nama?.charAt(0) || 'U'}</span>
                  </div>
                  <div>
                    <p className="dropdown-name">{user?.nama || 'User'}</p>
                    <p className="dropdown-wa">
                      <Phone size={11} /> {user?.nomor_whatsapp || '-'}
                    </p>
                  </div>
                </div>

                <div className="dropdown-divider" />

                <div className="dropdown-divider" />

                <button
                  className="dropdown-item danger"
                  id="dropdown-logout"
                  onClick={() => {
                    logout();
                    navigate('/login');
                  }}
                >
                  <LogOut size={15} />
                  <span>Keluar</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TopBar;
