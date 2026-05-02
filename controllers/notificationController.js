const Notification = require('../models/Notification');

const getNotifications = async (req, res) => {
  try {
    const id_user = req.user.id_user; // Diambil dari middleware verifyToken
    const notifications = await Notification.getByUser(id_user);
    const unreadCount = await Notification.getUnreadCount(id_user);

    res.json({
      success: true,
      data: notifications,
      unreadCount: unreadCount
    });
  } catch (error) {
    console.error('Error in getNotifications:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

const markAsRead = async (req, res) => {
  try {
    const { id_notifikasi } = req.params;
    const id_user = req.user.id_user;
    
    const success = await Notification.markAsRead(id_notifikasi, id_user);
    
    if (success) {
      res.json({ success: true, message: 'Notification marked as read' });
    } else {
      res.status(404).json({ success: false, message: 'Notification not found or unauthorized' });
    }
  } catch (error) {
    console.error('Error in markAsRead:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

const markAllAsRead = async (req, res) => {
  try {
    const id_user = req.user.id_user;
    await Notification.markAllAsRead(id_user);
    
    res.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Error in markAllAsRead:', error);
    res.status(500).json({ success: false, message: 'Internal Server Error' });
  }
};

module.exports = {
  getNotifications,
  markAsRead,
  markAllAsRead
};
