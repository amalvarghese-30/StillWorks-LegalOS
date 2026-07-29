const Notification = require('../Models/Notification');
const User = require('../Models/User');
const Task = require('../Models/Task');
const AuditLog = require('../Models/AuditLog');

// Get user's notifications
exports.getNotifications = async (req, res) => {
  try {
    const { page = 1, limit = 20, unreadOnly = false } = req.query;

    // Build query
    let query = { recipient: req.user.userId };

    if (unreadOnly === 'true') {
      query.isRead = false;
    }

    // Execute query with pagination
    const notifications = await Notification.find(query)
      .populate('sender', 'name email')
      .populate('relatedTask', 'title')
      .populate('relatedUser', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Notification.countDocuments(query);

    res.status(200).json({
      success: true,
      count: notifications.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: notifications
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching notifications',
      error: error.message
    });
  }
};

// Mark notification as read
exports.markAsRead = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user owns this notification
    if (notification.recipient.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this notification'
      });
    }

    notification.isRead = true;
    await notification.save();

    // Log notification update
    await AuditLog.logAction({
      action: 'UPDATE_NOTIFICATION',
      entityType: 'Notification',
      entityId: notification._id,
      userId: req.user.userId,
      description: `Notification marked as read`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    // Emit real-time update for unread count
    if (req.app && req.app.get('io')) {
      const unreadCount = await Notification.countDocuments({
        recipient: req.user.userId,
        isRead: false
      });
      req.app.get('io').to(`user_${req.user.userId}`).emit('notificationCountUpdate', { count: unreadCount });
    }

    res.status(200).json({
      success: true,
      message: 'Notification marked as read',
      data: notification
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating notification',
      error: error.message
    });
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      { recipient: req.user.userId, isRead: false },
      { isRead: true }
    );

    // Log bulk notification update
    await AuditLog.logAction({
      action: 'UPDATE_NOTIFICATIONS_BULK',
      entityType: 'Notification',
      userId: req.user.userId,
      description: `Marked ${result.nModified} notifications as read`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    // Emit real-time update for unread count
    if (req.app && req.app.get('io')) {
      req.app.get('io').to(`user_${req.user.userId}`).emit('notificationCountUpdate', { count: 0 });
    }

    res.status(200).json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating notifications',
      error: error.message
    });
  }
};

// Delete notification
exports.deleteNotification = async (req, res) => {
  try {
    const notification = await Notification.findById(req.params.id);

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    // Check if user owns this notification
    if (notification.recipient.toString() !== req.user.userId) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this notification'
      });
    }

    // Store notification info for logging before deletion
    const notificationId = notification._id;

    await notification.remove();

    // Log notification deletion
    await AuditLog.logAction({
      action: 'DELETE_NOTIFICATION',
      entityType: 'Notification',
      entityId: notificationId,
      userId: req.user.userId,
      description: `Notification deleted`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    // Emit real-time update for unread count
    if (req.app && req.app.get('io')) {
      const unreadCount = await Notification.countDocuments({
        recipient: req.user.userId,
        isRead: false
      });
      req.app.get('io').to(`user_${req.user.userId}`).emit('notificationCountUpdate', { count: unreadCount });
    }

    res.status(200).json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting notification',
      error: error.message
    });
  }
};

// Get unread notification count
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Notification.countDocuments({
      recipient: req.user.userId,
      isRead: false
    });

    res.status(200).json({
      success: true,
      data: { count }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching unread count',
      error: error.message
    });
  }
};

// Helper function to create a notification (to be used elsewhere in the app)
exports.createNotification = async (notificationData, io) => {
  try {
    const notification = await Notification.create(notificationData);

    // Emit real-time notification to the user
    if (io) {
      // Send the new notification
      const populatedNotification = await notification.populate([
        { path: 'sender', select: 'name email' },
        { path: 'relatedTask', select: 'title' },
        { path: 'relatedUser', select: 'name email' }
      ]);

      io.to(`user_${notificationData.recipient}`).emit('newNotification', populatedNotification);

      // Update unread count
      const unreadCount = await Notification.countDocuments({
        recipient: notificationData.recipient,
        isRead: false
      });
      io.to(`user_${notificationData.recipient}`).emit('notificationCountUpdate', { count: unreadCount });
    }

    return notification;
  } catch (error) {
    console.error('Error creating notification:', error);
    throw error;
  }
};