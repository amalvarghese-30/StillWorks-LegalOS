const Task = require('../Models/Task');
const User = require('../Models/User');
const { createNotification } = require('./notificationController');
const AuditLog = require('../Models/AuditLog');

// Create a new task
exports.createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      assignedTo,
      priority,
      dueDate,
      estimatedHours
    } = req.body;

    // Validate that assignedTo user exists
    const userExists = await User.findById(assignedTo);
    if (!userExists) {
      return res.status(400).json({
        success: false,
        message: 'Assigned user does not exist'
      });
    }

    // Create task
    const task = await Task.create({
      title,
      description,
      assignedTo,
      assignedBy: req.user.userId, // Current logged-in user
      priority: priority || 'medium',
      dueDate,
      estimatedHours
    });

    // Notify the assigned user about the new task
    const io = req.app.get('io');
    await this.createNotification({
      recipient: assignedTo,
      sender: req.user.userId,
      type: 'task_assigned',
      title: 'New Task Assigned',
      message: `You have been assigned a new task: "${title}"`,
      relatedTask: task._id
    }, io);

    // Log task creation
    await AuditLog.logAction({
      action: 'CREATE_TASK',
      entityType: 'Task',
      entityId: task._id,
      userId: req.user.userId,
      description: `Task created: "${title}" assigned to ${userExists.name}`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error creating task',
      error: error.message
    });
  }
};

// Get all tasks (with filtering and pagination)
exports.getTasks = async (req, res) => {
  try {
    // Query parameters for filtering
    const {
      status,
      priority,
      assignedTo,
      assignedBy,
      page = 1,
      limit = 10
    } = req.query;

    // Build query
    let query = {};

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Filter by priority
    if (priority) {
      query.priority = priority;
    }

    // Filter by assignedTo
    if (assignedTo) {
      query.assignedTo = assignedTo;
    }

    // Filter by assignedBy
    if (assignedBy) {
      query.assignedBy = assignedBy;
    }

    // For regular users, only show tasks assigned to them or created by them
    // unless they are admin or super_admin
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      query.$or = [
        { assignedTo: req.user.userId },
        { assignedBy: req.user.userId }
      ];
    }

    // Execute query with pagination
    const tasks = await Task.find(query)
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Task.countDocuments(query);

    res.status(200).json({
      success: true,
      count: tasks.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: tasks
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching tasks',
      error: error.message
    });
  }
};

// Get a single task by ID
exports.getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'name email')
      .populate('assignedBy', 'name email')
      .populate('comments.user', 'name email');

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user has permission to view this task
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'super_admin' &&
      task.assignedTo._id.toString() !== req.user.userId &&
      task.assignedBy._id.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this task'
      });
    }

    // Log task view
    await AuditLog.logAction({
      action: 'VIEW_TASK',
      entityType: 'Task',
      entityId: task._id,
      userId: req.user.userId,
      description: `Task viewed: "${task.title}"`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching task',
      error: error.message
    });
  }
};

// Update a task
exports.updateTask = async (req, res) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user has permission to update this task
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'super_admin' &&
      task.assignedTo.toString() !== req.user.userId &&
      task.assignedBy.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task'
      });
    }

    // Store original values for comparison
    const originalStatus = task.status;
    const originalAssignee = task.assignedTo.toString();

    // Fields that can be updated
    const {
      title,
      description,
      priority,
      status,
      dueDate,
      estimatedHours,
      actualHours,
      progress
    } = req.body;

    // Update fields if provided
    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (priority !== undefined) task.priority = priority;
    if (status !== undefined) task.status = status;
    if (dueDate !== undefined) task.dueDate = dueDate;
    if (estimatedHours !== undefined) task.estimatedHours = estimatedHours;
    if (actualHours !== undefined) task.actualHours = actualHours;
    if (progress !== undefined) task.progress = progress;

    // Update the task
    task = await task.save();

    // Notify about updates
    const io = req.app.get('io');

    // Notify assignee if assignment changed
    if (status !== undefined && status !== originalStatus) {
      await this.createNotification({
        recipient: task.assignedTo,
        sender: req.user.userId,
        type: 'task_updated',
        title: 'Task Status Updated',
        message: `The status of task "${task.title}" has been changed to "${status}"`,
        relatedTask: task._id
      }, io);
    }

    // Notify assignee if assigned to changed
    if (req.body.assignedTo && req.body.assignedTo !== originalAssignee) {
      await this.createNotification({
        recipient: req.body.assignedTo,
        sender: req.user.userId,
        type: 'task_assigned',
        title: 'Task Reassigned',
        message: `You have been assigned to task: "${task.title}"`,
        relatedTask: task._id
      }, io);
    }

    // Log task update
    await AuditLog.logAction({
      action: 'UPDATE_TASK',
      entityType: 'Task',
      entityId: task._id,
      userId: req.user.userId,
      description: `Task updated: "${task.title}"`,
      changes: {
        status: status !== undefined ? { old: originalStatus, new: status } : undefined,
        assignedTo: req.body.assignedTo && req.body.assignedTo !== originalAssignee ?
                  { old: originalAssignee, new: req.body.assignedTo.toString() } : undefined
      },
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Task updated successfully',
      data: task
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating task',
      error: error.message
    });
  }
};

// Delete a task
exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user has permission to delete this task
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'super_admin' &&
      task.assignedBy.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this task'
      });
    }

    // Store task info for logging before deletion
    const taskTitle = task.title;
    const assigneeId = task.assignedTo.toString();

    await task.remove();

    // Notify the task assignee that the task was deleted
    const io = req.app.get('io');
    await this.createNotification({
      recipient: assigneeId,
      sender: req.user.userId,
      type: 'task_updated', // Using task_updated as there's no specific delete type, or we could add one
      title: 'Task Deleted',
      message: `The task "${taskTitle}" has been deleted`,
      relatedTask: task._id // Note: this will be invalid after deletion, but we're sending it before removal
    }, io);

    // Log task deletion
    await AuditLog.logAction({
      action: 'DELETE_TASK',
      entityType: 'Task',
      entityId: req.params.id, // Use the ID from params since the document is deleted
      userId: req.user.userId,
      description: `Task deleted: "${taskTitle}"`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting task',
      error: error.message
    });
  }
};

// Add a comment to a task
exports.addComment = async (req, res) => {
  try {
    const { comment } = req.body;
    const taskId = req.params.id;

    if (!comment || comment.trim() === '') {
      return res.status(400).json({
        success: false,
        message: 'Comment cannot be empty'
      });
    }

    const task = await Task.findById(taskId);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Check if user has permission to comment on this task
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'super_admin' &&
      task.assignedTo.toString() !== req.user.userId &&
      task.assignedBy.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to comment on this task'
      });
    }

    // Add comment
    task.comments.push({
      user: req.user.userId,
      comment: comment.trim()
    });

    await task.save();

    // Populate the newly added comment with user info
    await task.populate('comments.$.user', 'name email');

    // Notify relevant users about the comment
    const io = req.app.get('io');

    // Notify the task assignee (if different from commenter)
    if (task.assignedTo.toString() !== req.user.userId) {
      await this.createNotification({
        recipient: task.assignedTo,
        sender: req.user.userId,
        type: 'task_commented',
        title: 'New Comment on Task',
        message: `Someone commented on your task: "${task.title}"`,
        relatedTask: task._id
      }, io);
    }

    // Notify the task creator (if different from commenter and assignee)
    if (task.assignedBy.toString() !== req.user.userId &&
        task.assignedBy.toString() !== task.assignedTo.toString()) {
      await this.createNotification({
        recipient: task.assignedBy,
        sender: req.user.userId,
        type: 'task_commented',
        title: 'New Comment on Task',
        message: `Someone commented on a task you created: "${task.title}"`,
        relatedTask: task._id
      }, io);
    }

    // Log comment addition
    await AuditLog.logAction({
      action: 'ADD_COMMENT',
      entityType: 'Comment',
      userId: req.user.userId,
      description: `Comment added to task: "${task.title}"`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Comment added successfully',
      data: task.comments[task.comments.length - 1]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error adding comment',
      error: error.message
    });
  }
};

// Get task statistics for dashboard
exports.getTaskStats = async (req, res) => {
  try {
    let matchQuery = {};

    // For regular users, only show their own tasks
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      matchQuery.$or = [
        { assignedTo: req.user.userId },
        { assignedBy: req.user.userId }
      ];
    }

    const stats = await Task.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          assignedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'assigned'] }, 1, 0] }
          },
          inProgressTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] }
          },
          pendingTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] }
          },
          underReviewTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'under_review'] }, 1, 0] }
          },
          completedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'completed'] }, 1, 0] }
          },
          rejectedTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'rejected'] }, 1, 0] }
          },
          onHoldTasks: {
            $sum: { $cond: [{ $eq: ['$status', 'on_hold'] }, 1, 0] }
          },
          overdueTasks: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $gt: ['$dueDate', new Date()] },
                    { $ne: ['$status', 'completed'] }
                  ]
                },
                1,
                0
              ]
            }
          },
          dueTodayTasks: {
            $sum: {
              $cond: [
                {
                  $and: [
                    {
                      $gte: [
                        '$dueDate',
                        new Date(new Date().setHours(0, 0, 0, 0))
                      ]
                    },
                    {
                      $lt: [
                        '$dueDate',
                        new Date(new Date().setHours(23, 59, 59, 999))
                      ]
                    },
                    { $ne: ['$status', 'completed'] }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]);

    const defaultStats = {
      totalTasks: 0,
      assignedTasks: 0,
      inProgressTasks: 0,
      pendingTasks: 0,
      underReviewTasks: 0,
      completedTasks: 0,
      rejectedTasks: 0,
      onHoldTasks: 0,
      overdueTasks: 0,
      dueTodayTasks: 0
    };

    res.status(200).json({
      success: true,
      data: stats.length > 0 ? stats[0] : defaultStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching task statistics',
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

// Helper function to create a notification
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