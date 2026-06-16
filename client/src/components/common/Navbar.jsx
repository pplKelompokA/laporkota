import React from 'react';
import NotificationBell from '../../components/common/NotificationBell';

const Navbar = () => {
  return (
    <nav style={{ 
      display: 'flex', 
      justifyContent: 'space-between', 
      padding: '10px 20px', 
      background: '#282c34', 
      color: 'white',
      alignItems: 'center' 
    }}>
      <div style={{ fontWeight: 'bold', fontSize: '20px' }}>LaporKota</div>
      <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
        <a href="/" style={{ color: 'white', textDecoration: 'none' }}>Home</a>
        {/* Komponen Lonceng yang kita buat tadi */}
        <NotificationBell />
        <button style={{ cursor: 'pointer' }}>Logout</button>
      </div>
    </nav>
  );
};

export default Navbar;