const AuditLog = require('../Models/AuditLog');

// Middleware to automatically log actions
const auditLogger = (action, entityType, descriptionFn) => {
  return async (req, res, next) => {
    try {
      // Continue with the original request
      const resSend = res.send;
      res.send = function(body) {
        // Restore original send method
        res.send = resSend;

        // Log the action after the request is processed
        // Only log successful responses (status code < 400)
        if (res.statusCode < 400) {
          let entityId = null;
          let changes = {};

          // Try to extract entity ID from request params or body
          if (req.params && req.params.id) {
            entityId = req.params.id;
          } else if (req.body && req.body._id) {
            // For create operations, we might not have the ID yet
            // In that case, we'll try to get it from the response body
            if (typeof body === 'object' && body !== null && body._id) {
              entityId = body._id;
            }
          }

          // For update operations, try to capture changes
          if (action.includes('UPDATE') && req.body) {
            changes = req.body;
          }

          // Call the description function if provided
          const description = typeof descriptionFn === 'function'
            ? descriptionFn(req, res)
            : description;

          // Create audit log entry
          AuditLog.logAction({
            action,
            entityType,
            entityId,
            userId: req.user ? req.user.userId : null,
            description,
            changes,
            ipAddress: req.ip || req.connection.remoteAddress,
            userAgent: req.get('User-Agent') || req.headers['user-agent']
          }).catch(err => {
            console.error('Failed to create audit log:', err);
          });
        }

        // Call the original send method
        return resSend.call(this, body);
      };

      next();
    } catch (error) {
      console.error('Error in audit logger middleware:', error);
      next(); // Continue even if logging fails
    }
  };
};

module.exports = auditLogger;