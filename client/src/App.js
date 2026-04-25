import React from 'react';
import './App.css';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import ReportList from './components/ReportList';

function App() {
  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Bahagian Kandungan Utama */}
      <div className="flex-1 ml-64 flex flex-col">        
        <main className="p-8">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <ReportList />
          </div>
        </main>
      </div>
    </div>
  );
}

export default App;
