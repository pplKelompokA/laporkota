import logo from './logo.svg';
import './App.css';

// 1. Import Provider dan Navbar (Pastikan file-file ini sudah kamu buat)
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar';
import React from 'react';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
  

function App() {
  // Test pop-up toast
  // const testToast = () => toast.info('Tes notifikasi');
  return (
    // 2. Bungkus seluruh aplikasi dengan NotificationProvider
    <NotificationProvider>
      <div className="App">
        
        {/* 3. Letakkan Navbar di bagian paling atas */}
        <Navbar />

        <header className="App-header">
          {/* Buat cek Pop up Toast (bisa dihapus nanti) */}
          {/* <button onClick={testToast} style={{margin:10}}>Tes Toast</button> */}
          <img src={logo} className="App-logo" alt="logo" />
          <p>
            Edit <code>src/App.js</code> and save to reload.
            <br />
            Lonceng notifikasi sekarang sudah aktif di Navbar!
          </p>
          <a
            className="App-link"
            href="https://reactjs.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Learn React
          </a>
        </header>
        <ToastContainer position="top-right" newestOnTop />
      </div>
    </NotificationProvider>
  );
}

export default App;

// Test