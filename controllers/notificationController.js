// controllers/notificationController.js
// PBI-07 — Handler endpoint REST untuk notifikasi

const Notification = require('../models/Notification');

/**
 * GET /api/notifications
 * Mengambil daftar notifikasi + jumlah unread milik user yang sedang login.
 */
const getNotifications = async (req, res) => {
  try {
    const { id_user } = req.user; // dari middleware verifyToken

    const [notifications, unreadCount] = await Promise.all([
      Notification.getByUser(id_user, 30),
      Notification.getUnreadCount(id_user),
    ]);

    res.json({
      success: true,
      data: notifications,
      unreadCount,
    });
  } catch (error) {
    console.error('[notificationController.getNotifications]', error);
    res.status(500).json({ success: false, message: 'Gagal mengambil notifikasi.' });
  }
};

/**
 * PATCH /api/notifications/:id_notifikasi/read
 * Tandai satu notifikasi sebagai sudah dibaca.
 */
const markAsRead = async (req, res) => {
  try {
    const { id_notifikasi } = req.params;
    const { id_user } = req.user;

    const updated = await Notification.markAsRead(id_notifikasi, id_user);

    if (!updated) {
      return res.status(404).json({ success: false, message: 'Notifikasi tidak ditemukan.' });
    }

    res.json({ success: true, message: 'Notifikasi ditandai sudah dibaca.' });
  } catch (error) {
    console.error('[notificationController.markAsRead]', error);
    res.status(500).json({ success: false, message: 'Gagal memperbarui notifikasi.' });
  }
};

/**
 * PATCH /api/notifications/read-all
 * Tandai semua notifikasi milik user yang login sebagai sudah dibaca.
 */
const markAllAsRead = async (req, res) => {
  try {
    const { id_user } = req.user;
    const count = await Notification.markAllAsRead(id_user);

    res.json({
      success: true,
      message: `${count} notifikasi ditandai sudah dibaca.`,
    });
  } catch (error) {
    console.error('[notificationController.markAllAsRead]', error);
    res.status(500).json({ success: false, message: 'Gagal memperbarui notifikasi.' });
  }
};

module.exports = { getNotifications, markAsRead, markAllAsRead };