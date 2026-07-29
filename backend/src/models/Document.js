// backend/src/models/Document.js
const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
    // Basic information
    originalName: {
        type: String,
        required: true,
    },
    filename: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        default: '',
    },

    // Storage
    storageKey: {
        type: String,
        required: true,
    },
    storageUrl: {
        type: String,
        required: true,
    },
    fileSize: {
        type: Number,
        required: true,
    },
    fileHash: {
        type: String,
        required: true,
    },
    mimeType: {
        type: String,
        required: true,
    },

    // Entity relationship
    entityType: {
        type: String,
        enum: ['case', 'client', 'task', 'hearing', 'general'],
        required: true,
    },
    entityId: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: 'entityType',
        required: true,
    },

    // User information
    uploadedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },

    // Permissions
    isPublic: {
        type: Boolean,
        default: false,
    },
    accessList: [{
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        permission: {
            type: String,
            enum: ['read', 'comment', 'edit', 'delete', 'share'],
            default: 'read',
        },
    }],

    // Tags & metadata
    tags: [{
        type: String,
    }],
    metadata: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: {},
    },

    // Versioning
    version: {
        type: Number,
        default: 1,
    },
    isLatestVersion: {
        type: Boolean,
        default: true,
    },
    previousVersion: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
    },
    nextVersion: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Document',
    },
    changeNote: {
        type: String,
        default: '',
    },

    // Status
    status: {
        type: String,
        enum: ['draft', 'review', 'approved', 'rejected', 'archived'],
        default: 'draft',
    },

    // OCR & AI
    ocrStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending',
    },
    ocrText: {
        type: String,
    },
    aiStatus: {
        type: String,
        enum: ['pending', 'processing', 'completed', 'failed'],
        default: 'pending',
    },
    aiSummary: {
        type: String,
    },
    aiMetadata: {
        type: Map,
        of: mongoose.Schema.Types.Mixed,
        default: {},
    },

    // Retention
    retentionDate: {
        type: Date,
    },
    retentionPolicy: {
        type: String,
        enum: ['permanent', '1year', '3years', '5years', '7years', 'custom'],
        default: 'permanent',
    },

    // Check-in/Check-out
    isCheckedOut: {
        type: Boolean,
        default: false,
    },
    checkedOutBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    checkedOutAt: {
        type: Date,
    },

    // Activity
    viewCount: {
        type: Number,
        default: 0,
    },
    downloadCount: {
        type: Number,
        default: 0,
    },

    // Timestamps
    createdAt: {
        type: Date,
        default: Date.now,
    },
    updatedAt: {
        type: Date,
        default: Date.now,
    },
}, {
    timestamps: true,
});

// Indexes for performance
documentSchema.index({ entityType: 1, entityId: 1 });
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ tags: 1 });
documentSchema.index({ version: 1, isLatestVersion: 1 });
documentSchema.index({ originalName: 'text', description: 'text', tags: 'text' });
documentSchema.index({ createdAt: -1 });

// Pre-save middleware
documentSchema.pre('save', function (next) {
    this.updatedAt = new Date();
    next();
});

// Instance methods
documentSchema.methods.incrementViewCount = async function () {
    this.viewCount += 1;
    return this.save();
};

documentSchema.methods.incrementDownloadCount = async function () {
    this.downloadCount += 1;
    return this.save();
};

documentSchema.methods.checkOut = async function (userId) {
    if (this.isCheckedOut) {
        throw new Error(`Document is already checked out by ${this.checkedOutBy}`);
    }
    this.isCheckedOut = true;
    this.checkedOutBy = userId;
    this.checkedOutAt = new Date();
    return this.save();
};

documentSchema.methods.checkIn = async function () {
    this.isCheckedOut = false;
    this.checkedOutBy = null;
    this.checkedOutAt = null;
    return this.save();
};

// Static methods
documentSchema.statics.findByEntity = function (entityType, entityId) {
    return this.find({ entityType, entityId, isLatestVersion: true })
        .sort({ createdAt: -1 });
};

documentSchema.statics.findLatest = function (documentId) {
    return this.findOne({
        $or: [
            { _id: documentId },
            { documentId: documentId },
        ],
        isLatestVersion: true,
    });
};

module.exports = mongoose.model('Document', documentSchema);