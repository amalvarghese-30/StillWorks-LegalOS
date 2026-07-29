const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  action: {
    type: String,
    required: true,
    enum: [
      'CREATE_USER', 'UPDATE_USER', 'DELETE_USER',
      'CREATE_TASK', 'UPDATE_TASK', 'DELETE_TASK',
      'UPLOAD_DOCUMENT', 'DELETE_DOCUMENT',
      'LOGIN', 'LOGOUT',
      'CREATE_NOTIFICATION', 'READ_NOTIFICATION',
      'ADD_COMMENT', 'UPDATE_COMMENT',
      'CHANGE_ROLE', 'CHANGE_STATUS'
    ]
  },
  entityType: {
    type: String,
    required: true,
    enum: ['User', 'Task', 'Document', 'Notification', 'Comment', 'Session']
  },
  entityId: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'entityType'
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  userName: {
    type: String
  },
  userRole: {
    type: String
  },
  description: {
    type: String
  },
  changes: {
    type: Object, // Store changes made
    default: {}
  },
  ipAddress: {
    type: String
  },
  userAgent: {
    type: String
  },
  // For tracking changes to specific fields
  modifiedFields: [{
    fieldName: String,
    oldValue: mongoose.Schema.Types.Mixed,
    newValue: mongoose.Schema.Types.Mixed
  }]
}, {
  timestamps: true
});

// Indexes for efficient querying
auditLogSchema.index({ userId: 1, createdAt: -1 });
auditLogSchema.index({ entityType: 1, entityId: 1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });

// Static method to log an action
auditLogSchema.statics.logAction = async function(options) {
  try {
    const {
      action,
      entityType,
      entityId,
      userId,
      description,
      changes = {},
      ipAddress,
      userAgent,
      modifiedFields = []
    } = options;

    // Get user details if userId is provided
    let userName = '';
    let userRole = '';

    if (userId) {
      const User = mongoose.model('User');
      const user = await User.findById(userId);
      if (user) {
        userName = user.name;
        userRole = user.role;
      }
    }

    const auditLog = await this.create({
      action,
      entityType,
      entityId: entityId || null,
      userId: userId || null,
      userName,
      userRole,
      description,
      changes,
      ipAddress,
      userAgent,
      modifiedFields
    });

    return auditLog;
  } catch (error) {
    console.error('Error creating audit log:', error);
    // Don't throw error as audit logging failures shouldn't break main operations
    return null;
  }
};

module.exports = mongoose.model('AuditLog', auditLogSchema);