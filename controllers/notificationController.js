const Notification = require('../models/Notification');

const getNotifications = async (req, res) => {
  try {
    // Membaca id_user dari dummy auth middleware di bawah
    const id_user = req.user ? req.user.id_user : 'USR-001'; 
    const notifications = await Notification.getByUser(id_user);
    const unreadCount = await Notification.getUnreadCount(id_user);
    
    res.json({ success: true, data: notifications, unreadCount });
  } catch (error) {
    console.error("Error getNotifications:", error.message);
    res.status(500).json({ success: false, message: "Gagal mengambil notifikasi" });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id_notifikasi } = req.params;
    const id_user = req.user ? req.user.id_user : 'USR-001';
    await Notification.markAsRead(id_notifikasi, id_user);
    res.json({ success: true, message: 'Notifikasi dibaca' });
  } catch (error) {
    res.status(500).json({ success: false, message: "Gagal update notifikasi" });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const id_user = req.user ? req.user.id_user : 'USR-001';
    await Notification.markAllAsRead(id_user);
    res.json({ success: true, message: 'Semua notifikasi dibaca' });
  } catch (error) {
    res.status(500).json({ success: false, message: "Gagal update semua notifikasi" });
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead };