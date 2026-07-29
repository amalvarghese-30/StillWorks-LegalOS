const Document = require('../Models/Document');
const User = require('../Models/User');
const Task = require('../Models/Task');
const { createNotification } = require('./notificationController');
const AuditLog = require('../Models/AuditLog');
const path = require('path');
const fs = require('fs');

// Upload a document
exports.uploadDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const {
      description,
      relatedTask,
      relatedUser,
      tags,
      isPublic
    } = req.body;

    // Validate relatedTask if provided
    if (relatedTask) {
      const taskExists = await Task.findById(relatedTask);
      if (!taskExists) {
        return res.status(400).json({
          success: false,
          message: 'Related task not found'
        });
      }
    }

    // Validate relatedUser if provided
    if (relatedUser) {
      const userExists = await User.findById(relatedUser);
      if (!userExists) {
        return res.status(400).json({
          success: false,
          message: 'Related user not found'
        });
      }
    }

    // Create document record
    const document = await Document.create({
      filename: req.file.filename,
      originalName: req.file.originalname,
      description: description || '',
      filePath: req.file.path,
      fileSize: req.file.size,
      mimeType: req.file.mimetype,
      uploadedBy: req.user.userId,
      relatedTask: relatedTask || null,
      relatedUser: relatedUser || null,
      tags: tags ? JSON.parse(tags) : [],
      isPublic: isPublic === 'true' || false
    });

    // Notify relevant users if related to a task or user
    const io = req.app.get('io');
    let notificationRecipients = [];

    if (relatedTask) {
      // Get task to find assignee and creator
      const task = await Task.findById(relatedTask).populate('assignedTo assignedBy');
      if (task) {
        if (task.assignedTo && task.assignedTo._id.toString() !== req.user.userId) {
          notificationRecipients.push(task.assignedTo._id.toString());
        }
        if (task.assignedBy && task.assignedBy._id.toString() !== req.user.userId &&
            task.assignedBy._id.toString() !== task.assignedTo._id.toString()) {
          notificationRecipients.push(task.assignedBy._id.toString());
        }
      }
    } else if (relatedUser && relatedUser !== req.user.userId) {
      notificationRecipients.push(relatedUser);
    }

    // Send notifications
    for (const recipientId of notificationRecipients) {
      await this.createNotification({
        recipient: recipientId,
        sender: req.user.userId,
        type: 'document_uploaded',
        title: 'New Document Uploaded',
        message: `A new document "${document.originalName}" has been uploaded${relatedTask ? ' to a task' : ''}${relatedUser ? ' and shared with you' : ''}`,
        relatedTask: document._id // Using document ID as reference
      }, io);
    }

    // Log document upload
    await AuditLog.logAction({
      action: 'CREATE_DOCUMENT',
      entityType: 'Document',
      entityId: document._id,
      userId: req.user.userId,
      description: `Document uploaded: "${document.originalName}"`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(201).json({
      success: true,
      message: 'Document uploaded successfully',
      data: document
    });
  } catch (error) {
    // Clean up uploaded file if database operation failed
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      success: false,
      message: 'Server error uploading document',
      error: error.message
    });
  }
};

// Get all documents (with filtering and pagination)
exports.getDocuments = async (req, res) => {
  try {
    // Query parameters for filtering
    const {
      search,
      tags,
      uploadedBy,
      relatedTask,
      relatedUser,
      isPublic,
      page = 1,
      limit = 10
    } = req.query;

    // Build query
    let query = {};

    // Text search on filename and description
    if (search) {
      query.$or = [
        { filename: { $regex: search, $options: 'i' } },
        { originalName: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by tags
    if (tags) {
      const tagArray = JSON.parse(tags);
      query.tags = { $in: tagArray };
    }

    // Filter by uploadedBy
    if (uploadedBy) {
      query.uploadedBy = uploadedBy;
    }

    // Filter by relatedTask
    if (relatedTask) {
      query.relatedTask = relatedTask;
    }

    // Filter by relatedUser
    if (relatedUser) {
      query.relatedUser = relatedUser;
    }

    // Filter by isPublic
    if (isPublic !== undefined) {
      query.isPublic = isPublic === 'true';
    }

    // For regular users, only show their own documents or public ones
    // unless they are admin or super_admin
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      query.$or = [
        { uploadedBy: req.user.userId },
        { isPublic: true }
      ];
    }

    // Execute query with pagination
    const documents = await Document.find(query)
      .populate('uploadedBy', 'name email')
      .populate('relatedTask', 'title')
      .populate('relatedUser', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    // Get total count for pagination
    const total = await Document.countDocuments(query);

    res.status(200).json({
      success: true,
      count: documents.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      data: documents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching documents',
      error: error.message
    });
  }
};

// Get a single document by ID
exports.getDocumentById = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id)
      .populate('uploadedBy', 'name email')
      .populate('relatedTask', 'title')
      .populate('relatedUser', 'name email');

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check if user has permission to view this document
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'super_admin' &&
      document.uploadedBy._id.toString() !== req.user.userId &&
      !document.isPublic
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this document'
      });
    }

    // Log document view
    await AuditLog.logAction({
      action: 'VIEW_DOCUMENT',
      entityType: 'Document',
      entityId: document._id,
      userId: req.user.userId,
      description: `Document viewed: "${document.originalName}"`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching document',
      error: error.message
    });
  }
};

// Update a document
exports.updateDocument = async (req, res) => {
  try {
    let document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check if user has permission to update this document
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'super_admin' &&
      document.uploadedBy.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this document'
      });
    }

    // Fields that can be updated
    const {
      description,
      relatedTask,
      relatedUser,
      tags,
      isPublic
    } = req.body;

    // Validate relatedTask if provided
    if (relatedTask) {
      const taskExists = await Task.findById(relatedTask);
      if (!taskExists) {
        return res.status(400).json({
          success: false,
          message: 'Related task not found'
        });
      }
    }

    // Validate relatedUser if provided
    if (relatedUser) {
      const userExists = await User.findById(relatedUser);
      if (!userExists) {
        return res.status(400).json({
          success: false,
          message: 'Related user not found'
        });
      }
    }

    // Update fields if provided
    if (description !== undefined) document.description = description;
    if (relatedTask !== undefined) document.relatedTask = relatedTask;
    if (relatedUser !== undefined) document.relatedUser = relatedUser;
    if (tags !== undefined) document.tags = JSON.parse(tags);
    if (isPublic !== undefined) document.isPublic = isPublic === 'true';

    // Update the document
    const originalDoc = await Document.findById(req.params.id); // Get original for tracking changes
    document = await document.save();

    // Log document update
    await AuditLog.logAction({
      action: 'UPDATE_DOCUMENT',
      entityType: 'Document',
      entityId: document._id,
      userId: req.user.userId,
      description: `Document updated: "${document.originalName}"`,
      changes: {
        description: description !== undefined ? { old: originalDoc.description, new: description } : undefined,
        relatedTask: relatedTask !== undefined ? { old: originalDoc.relatedTask, new: relatedTask } : undefined,
        relatedUser: relatedUser !== undefined ? { old: originalDoc.relatedUser, new: relatedUser } : undefined,
        tags: tags !== undefined ? { old: originalDoc.tags, new: JSON.parse(tags) } : undefined,
        isPublic: isPublic !== undefined ? { old: originalDoc.isPublic, new: isPublic === 'true' } : undefined
      },
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Document updated successfully',
      data: document
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error updating document',
      error: error.message
    });
  }
};

// Delete a document
exports.deleteDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check if user has permission to delete this document
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'super_admin' &&
      document.uploadedBy.toString() !== req.user.userId
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this document'
      });
    }

    // Store document info for logging before deletion
    const docFilename = document.originalName;
    const docId = document._id;

    // Delete the physical file
    const filePath = path.resolve(document.filePath);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete the document record
    await document.remove();

    // Log document deletion
    await AuditLog.logAction({
      action: 'DELETE_DOCUMENT',
      entityType: 'Document',
      entityId: docId,
      userId: req.user.userId,
      description: `Document deleted: "${docFilename}"`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    res.status(200).json({
      success: true,
      message: 'Document deleted successfully'
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error deleting document',
      error: error.message
    });
  }
};

// Download a document
exports.downloadDocument = async (req, res) => {
  try {
    const document = await Document.findById(req.params.id);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found'
      });
    }

    // Check if user has permission to download this document
    if (
      req.user.role !== 'admin' &&
      req.user.role !== 'super_admin' &&
      document.uploadedBy.toString() !== req.user.userId &&
      !document.isPublic
    ) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to download this document'
      });
    }

    // Log document download
    await AuditLog.logAction({
      action: 'DOWNLOAD_DOCUMENT',
      entityType: 'Document',
      entityId: document._id,
      userId: req.user.userId,
      description: `Document downloaded: "${document.originalName}"`,
      ipAddress: req.ip || req.connection.remoteAddress,
      userAgent: req.get('User-Agent') || req.headers['user-agent']
    });

    const filePath = path.resolve(document.filePath);

    // Check if file exists
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'File not found on server'
      });
    }

    // Set headers for file download
    res.setHeader('Content-Type', document.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${document.originalName}"`);

    // Send file
    res.sendFile(filePath);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error downloading document',
      error: error.message
    });
  }
};

// Get document statistics
exports.getDocumentStats = async (req, res) => {
  try {
    let matchQuery = {};

    // For regular users, only show their own documents
    if (req.user.role !== 'admin' && req.user.role !== 'super_admin') {
      matchQuery.$or = [
        { uploadedBy: req.user.userId },
        { isPublic: true }
      ];
    }

    const stats = await Document.aggregate([
      { $match: matchQuery },
      {
        $group: {
          _id: null,
          totalDocuments: { $sum: 1 },
          totalSize: { $sum: '$fileSize' },
          publicDocuments: {
            $sum: { $cond: [{ $eq: ['$isPublic', true] }, 1, 0] }
          },
          privateDocuments: {
            $sum: { $cond: [{ $eq: ['$isPublic', false] }, 1, 0] }
          }
        }
      }
    ]);

    const defaultStats = {
      totalDocuments: 0,
      totalSize: 0,
      publicDocuments: 0,
      privateDocuments: 0
    };

    res.status(200).json({
      success: true,
      data: stats.length > 0 ? stats[0] : defaultStats
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Server error fetching document statistics',
      error: error.message
    });
  }
};