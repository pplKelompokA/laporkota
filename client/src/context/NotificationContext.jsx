// client/src/context/NotificationContext.jsx
// PBI-07 — Manages socket connection + notification state

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const NotificationContext = createContext(null);

const isLocalhost = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
const API_URL = process.env.REACT_APP_API_URL || (isLocalhost ? 'http://localhost:5000' : window.location.origin);
const SOCKET_URL = process.env.REACT_APP_SOCKET_URL || (isLocalhost ? 'http://localhost:5000' : window.location.origin);

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount,   setUnreadCount]   = useState(0);
  const [loading,       setLoading]       = useState(false);
  const socketRef = useRef(null);

  // ── Ambil notifikasi dari REST API ───────────────────────
  const fetchNotifications = async () => {
    const token = localStorage.getItem('token');
    if (!token) return;

    setLoading(true);
    try {
      const res  = await fetch(`${API_URL}/api/notifications`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setNotifications(data.data);
        setUnreadCount(data.unreadCount);
      }
    } catch (err) {
      console.error('Gagal mengambil notifikasi:', err);
    } finally {
      setLoading(false);
    }
  };

  // ── Setup Socket.io connection ────────────────────────────
  const connectSocket = () => {
    const token = localStorage.getItem('token');
    if (!token || socketRef.current?.connected) return;

    const socket = io(SOCKET_URL, {
      auth: { token },
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 2000,
    });

    socket.on('connect', () => {
      console.log('[Socket] Terhubung:', socket.id);
    });

    // Terima event notifikasi baru dari server
    socket.on('new_notification', (notif) => {
      setNotifications((prev) => [notif, ...prev]);
      setUnreadCount((prev) => prev + 1);
      toast.info(`Notifikasi baru: ${notif.judul_notifikasi}`, {
        position: "top-right",
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        progress: undefined,
      });
    });

    socket.on('disconnect', (reason) => {
      console.log('[Socket] Terputus:', reason);
    });

    socket.on('connect_error', (err) => {
      console.error('[Socket] Error koneksi:', err.message);
    });

    socketRef.current = socket;
  };

  const disconnectSocket = () => {
    socketRef.current?.disconnect();
    socketRef.current = null;
  };

  // ── Mark as read (satu) ──────────────────────────────────
  const markAsRead = async (id_notifikasi) => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`${API_URL}/api/notifications/${id_notifikasi}/read`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) =>
        prev.map((n) =>
          n.id_notifikasi === id_notifikasi ? { ...n, status_baca: true } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Gagal menandai notifikasi:', err);
    }
  };

  // ── Mark all as read ─────────────────────────────────────
  const markAllAsRead = async () => {
    const token = localStorage.getItem('token');
    try {
      await fetch(`${API_URL}/api/notifications/read-all`, {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token}` },
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, status_baca: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Gagal menandai semua notifikasi:', err);
    }
  };

  // Inisialisasi saat komponen mount
  useEffect(() => {
    fetchNotifications();
    connectSocket();
    return () => disconnectSocket();
  }, []);

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        fetchNotifications,
        markAsRead,
        markAllAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

// Custom hook untuk pakai context
export const useNotifications = () => {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications harus dipakai di dalam NotificationProvider');
  return ctx;
};