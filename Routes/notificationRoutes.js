const express = require('express');
const router = express.Router();
const { protect } = require('../Middleware/authMiddleware');
const {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  getUnreadCount
} = require('../Controllers/notificationController');

// All routes require authentication
router.use(protect);

router.route('/')
  .get(getNotifications);

router.route('/unread-count')
  .get(getUnreadCount);

router.route('/:id')
  .put(markAsRead)
  .delete(deleteNotification);

router.route('/mark-all-read')
  .put(markAllAsRead);

module.exports = router;