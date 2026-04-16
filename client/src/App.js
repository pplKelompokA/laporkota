import React from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import TopBar from './components/TopBar';
import UserDashboard from './pages/UserDashboard';

function App() {
  return (
    <div className="layout-container">
      <Sidebar />
      <div className="main-content">
        <TopBar />
        <div className="page-content">
          <UserDashboard />
        </div>
      </div>
    </div>
  );
}

export default App;
