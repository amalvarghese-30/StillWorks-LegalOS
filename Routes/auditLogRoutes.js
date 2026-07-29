const express = require('express');
const router = express.Router();
const {
  getAuditLogs,
  getAuditStats,
  exportAuditLogs,
  deleteOldAuditLogs
} = require('../Controllers/auditLogController');
const { protect } = require('../Middleware/authMiddleware');

// All routes require authentication and admin/super_admin role
router.use(protect);

// Audit log routes
router.get('/', getAuditLogs);
router.get('/stats', getAuditStats);
router.get('/export', exportAuditLogs);
router.delete('/cleanup', deleteOldAuditLogs);

module.exports = router;