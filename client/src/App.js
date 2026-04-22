import logo from './logo.svg';
import './App.css';

// 1. Import Provider dan Navbar (Pastikan file-file ini sudah kamu buat)
import { NotificationProvider } from './context/NotificationContext';
import Navbar from './components/Navbar'; 

function App() {
  return (
    // 2. Bungkus seluruh aplikasi dengan NotificationProvider
    <NotificationProvider>
      <div className="App">
        
        {/* 3. Letakkan Navbar di bagian paling atas */}
        <Navbar />

        <header className="App-header">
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
      </div>
    </NotificationProvider>
  );
}

export default App;