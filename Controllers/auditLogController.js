// Controllers/auditLogController.js
const AuditLog = require('../Models/AuditLog');
const User = require('../Models/User');

// Get audit logs (admin/super_admin only)
exports.getAuditLogs = async (req, res) => {
  try {
    // Check if user is admin or super_admin
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view audit logs'
      });
    }

    // Query parameters for filtering
    const {
      action,
      entityType,
      userId,
      startDate,
      endDate,
      page = 1,
      limit = 50
    } = req.query;

    // Build query
    let query = {};

    // Filter by action
    if (action) {
      query.action = action;
    }

    // Filter by entityType
    if (entityType) {
      query.entityType = entityType;
    }

    // Filter by userId
    if (userId) {
      query.userId = userId;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    // Execute query with pagination
    const auditLogs = await AuditLog.find(query)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await AuditLog.countDocuments(query);

    // Log audit log access
    await AuditLog.logAction({
      action: 'VIEW_AUDIT_LOGS',
      entityType: 'AuditLog',
      userId: req.user.userId,
      description: `Audit logs viewed (found ${total} records)`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      count: auditLogs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: auditLogs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching audit logs',
      error: error.message
    });
  }
};

// Get audit log statistics (admin/super_admin only)
exports.getAuditStats = async (req, res) => {
  try {
    // Check if user is admin or super_admin
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view audit statistics'
      });
    }

    const stats = await AuditLog.aggregate([
      {
        $group: {
          _id: null,
          totalLogs: { $sum: 1 },
          actions: {
            $push: '$action'
          },
          entityTypes: {
            $push: '$entityType'
          },
          users: {
            $push: '$userId'
          }
        }
      },
      {
        $project: {
          _id: 0,
          totalLogs: 1,
          uniqueActions: { $size: { $setUnion: ['$actions'] } },
          uniqueEntityTypes: { $size: { $setUnion: ['$entityTypes'] } },
          uniqueUsers: { $size: { $setUnion: ['$users'] } },
          actionsByType: {
            $push: {
              $arrayToObject: [
                {
                  $map: {
                    input: { $setUnion: ['$actions'] },
                    as: 'action',
                    in: [
                      '$$action',
                      {
                        $size: {
                          $filter: {
                            input: '$actions',
                            as: 'act',
                            cond: { $eq: ['$$act', '$$action'] }
                          }
                        }
                      }
                    ]
                  }
                }
              ]
            }
          }
        }
      }
    ]);

    const defaultStats = {
      totalLogs: 0,
      uniqueActions: 0,
      uniqueEntityTypes: 0,
      uniqueUsers: 0,
      actionsByType: {}
    };

    // Log audit stats access
    await AuditLog.logAction({
      action: 'VIEW_AUDIT_STATS',
      entityType: 'AuditLog',
      userId: req.user.userId,
      description: `Audit statistics viewed`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      data: stats.length > 0 ? stats[0] : defaultStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching audit statistics',
      error: error.message
    });
  }
};

// Export audit log (admin/super_admin only)
exports.exportAuditLogs = async (req, res) => {
  try {
    // Check if user is admin or super_admin
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to export audit logs'
      });
    }

    // Query parameters for filtering (same as getAuditLogs)
    const {
      action,
      entityType,
      userId,
      startDate,
      endDate
    } = req.query;

    // Build query
    let query = {};

    // Filter by action
    if (action) {
      query.action = action;
    }

    // Filter by entityType
    if (entityType) {
      query.entityType = entityType;
    }

    // Filter by userId
    if (userId) {
      query.userId = userId;
    }

    // Filter by date range
    if (startDate || endDate) {
      query.createdAt = {};
      if (startDate) {
        query.createdAt.$gte = new Date(startDate);
      }
      if (endDate) {
        query.createdAt.$lte = new Date(endDate);
      }
    }

    // Get all matching logs (no pagination for export)
    const auditLogs = await AuditLog.find(query)
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    // Log audit log export
    await AuditLog.logAction({
      action: 'EXPORT_AUDIT_LOGS',
      entityType: 'AuditLog',
      userId: req.user.userId,
      description: `Audit logs exported (${auditLogs.length} records)`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    // Convert to CSV
    const csvHeader = ['Timestamp', 'Action', 'Entity Type', 'Entity ID', 'User ID', 'User Name', 'User Role', 'Description', 'IP Address'];
    const csvRows = auditLogs.map(log => {
      return [
        new Date(log.createdAt).toISOString(),
        log.action,
        log.entityType,
        log.entityId || '',
        log.userId ? log.userId._id : '',
        log.userId ? log.userId.name : '',
        log.userId ? log.userId.role : '',
        log.description || '',
        log.ipAddress || ''
      ].map(field => {
        // Escape quotes and commas for CSV
        const escaped = ('' + field).replace(/"/g, '""');
        return /\n|,|"/.test(escaped) ? `"${escaped}"` : escaped;
      }).join(',');
    });

    const csvContent = [csvHeader.join(','), ...csvRows].join('\n');

    // Set response headers for CSV download
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=audit-log-${new Date().toISOString().slice(0, 10)}.csv`);

    // Send CSV file
    res.send(csvContent);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error exporting audit logs',
      error: error.message
    });
  }
};

// Delete old audit logs (admin/super_admin only)
exports.deleteOldAuditLogs = async (req, res) => {
  try {
    // Check if user is admin or super_admin
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete audit logs'
      });
    }

    const { days } = req.query;
    const daysToKeep = parseInt(days) || 90; // Default to 90 days
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);

    // Delete logs older than the cutoff date
    const result = await AuditLog.deleteMany({
      createdAt: { $lt: cutoffDate }
    });

    // Log audit log deletion
    await AuditLog.logAction({
      action: 'DELETE_AUDIT_LOGS',
      entityType: 'AuditLog',
      userId: req.user.userId,
      description: `Deleted ${result.deletedCount} audit log entries older than ${daysToKeep} days`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: `Deleted ${result.deletedCount} audit log entries older than ${daysToKeep} days`,
      deletedCount: result.deletedCount
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting audit logs',
      error: error.message
    });
  }
};

// Get actions by type for audit log
exports.getActionsByType = async (req, res) => {
  try {
    // Check if user is admin or super_admin
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view audit actions'
      });
    }

    const { entityType } = req.query;

    let matchQuery = {};
    if (entityType) {
      matchQuery.entityType = entityType;
    }

    const actions = await AuditLog.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: '$action',
          count: { $sum: 1 }
        }
      },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: actions.map(a => ({ action: a._id, count: a.count }))
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching audit actions',
      error: error.message
    });
  }
};

// Get audit logs for a specific entity
exports.getEntityAuditLogs = async (req, res) => {
  try {
    const { entityType, entityId } = req.params;

    // Check if user is admin or super_admin
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view audit logs'
      });
    }

    const logs = await AuditLog.find({
      entityType,
      entityId
    })
      .populate('userId', 'name email role')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: logs
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching entity audit logs',
      error: error.message
    });
  }
};