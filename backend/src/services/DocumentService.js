// backend/src/services/DocumentService.js
const { createStorageProvider } = require('./storage');
const AuditLog = require('../models/AuditLog');
const Document = require('../models/Document');
const User = require('../models/User');
const Case = require('../models/Case');
const Notification = require('../models/Notification');
const path = require('path');
const crypto = require('crypto');

class DocumentService {
    constructor(config) {
        this.storage = createStorageProvider(config);
        this.config = config;
    }

    /**
     * Upload a document
     */
    async uploadDocument({
        file,
        filename,
        mimeType,
        entityType,
        entityId,
        uploadedBy,
        description,
        tags = [],
        isPublic = false,
    }) {
        // Validate entity exists
        await this._validateEntity(entityType, entityId);

        // Upload to storage
        const storageResult = await this.storage.upload(file, filename, entityType.toLowerCase(), {
            entityType,
            entityId,
            uploadedBy,
            mimeType,
        });

        // Create document record
        const document = await Document.create({
            filename: storageResult.filename,
            originalName: filename,
            storageKey: storageResult.key,
            storageUrl: storageResult.url,
            fileSize: storageResult.size,
            fileHash: storageResult.hash,
            mimeType,
            uploadedBy,
            entityType,
            entityId,
            description: description || '',
            tags: tags || [],
            isPublic: isPublic || false,
            version: 1,
            isLatestVersion: true,
        });

        // Create audit log
        await AuditLog.logAction({
            action: 'UPLOAD_DOCUMENT',
            entityType: 'Document',
            entityId: document._id,
            userId: uploadedBy,
            description: `Uploaded: ${document.originalName}`,
            changes: {
                filename: document.originalName,
                size: document.fileSize,
                entityType,
                entityId,
            },
        });

        // Trigger background processing
        await this._triggerBackgroundProcessing(document);

        // Notify relevant users
        await this._notifyUpload(document);

        return document;
    }

    /**
     * Get a document by ID with permissions check
     */
    async getDocument(documentId, userId) {
        const document = await Document.findById(documentId)
            .populate('uploadedBy', 'name email')
            .populate('currentVersion');

        if (!document) {
            throw new Error('Document not found');
        }

        // Check permissions
        await this._checkPermission(document, userId, 'read');

        // Log view
        await AuditLog.logAction({
            action: 'VIEW_DOCUMENT',
            entityType: 'Document',
            entityId: document._id,
            userId,
            description: `Viewed: ${document.originalName}`,
        });

        return document;
    }

    /**
     * List documents with filtering
     */
    async listDocuments({
        userId,
        entityType,
        entityId,
        search,
        tags,
        uploadedBy,
        page = 1,
        limit = 20,
        sortBy = 'createdAt',
        sortOrder = 'desc',
    }) {
        const query = this._buildSearchQuery({
            userId,
            entityType,
            entityId,
            search,
            tags,
            uploadedBy,
        });

        const skip = (page - 1) * limit;
        const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

        const [documents, total] = await Promise.all([
            Document.find(query)
                .populate('uploadedBy', 'name email')
                .populate('currentVersion')
                .sort(sort)
                .skip(skip)
                .limit(limit),
            Document.countDocuments(query),
        ]);

        return {
            documents,
            total,
            page,
            totalPages: Math.ceil(total / limit),
            limit,
        };
    }

    /**
     * Update document metadata
     */
    async updateDocument(documentId, userId, updates) {
        const document = await Document.findById(documentId);
        if (!document) {
            throw new Error('Document not found');
        }

        await this._checkPermission(document, userId, 'edit');

        const allowedUpdates = {
            description: updates.description,
            tags: updates.tags,
            isPublic: updates.isPublic,
            entityType: updates.entityType,
            entityId: updates.entityId,
        };

        // Remove undefined values
        Object.keys(allowedUpdates).forEach(key => {
            if (allowedUpdates[key] === undefined) {
                delete allowedUpdates[key];
            }
        });

        // If entity changed, validate new entity
        if (updates.entityType && updates.entityId) {
            await this._validateEntity(updates.entityType, updates.entityId);
        }

        const oldDoc = document.toObject();
        Object.assign(document, allowedUpdates);
        await document.save();

        // Audit log
        await AuditLog.logAction({
            action: 'UPDATE_DOCUMENT',
            entityType: 'Document',
            entityId: document._id,
            userId,
            description: `Updated: ${document.originalName}`,
            changes: {
                old: oldDoc,
                new: document.toObject(),
            },
        });

        return document;
    }

    /**
     * Delete a document
     */
    async deleteDocument(documentId, userId) {
        const document = await Document.findById(documentId);
        if (!document) {
            throw new Error('Document not found');
        }

        await this._checkPermission(document, userId, 'delete');

        // Delete from storage
        await this.storage.delete(document.storageKey);

        // Delete document record
        await document.deleteOne();

        // Audit log
        await AuditLog.logAction({
            action: 'DELETE_DOCUMENT',
            entityType: 'Document',
            entityId: documentId,
            userId,
            description: `Deleted: ${document.originalName}`,
        });
    }

    /**
     * Download a document
     */
    async downloadDocument(documentId, userId) {
        const document = await Document.findById(documentId);
        if (!document) {
            throw new Error('Document not found');
        }

        await this._checkPermission(document, userId, 'download');

        // Audit log
        await AuditLog.logAction({
            action: 'DOWNLOAD_DOCUMENT',
            entityType: 'Document',
            entityId: document._id,
            userId,
            description: `Downloaded: ${document.originalName}`,
        });

        // Get signed URL or stream
        const stream = await this.storage.download(document.storageKey);
        return {
            stream,
            filename: document.originalName,
            mimeType: document.mimeType,
            size: document.fileSize,
        };
    }

    /**
     * Get download URL (signed)
     */
    async getDownloadUrl(documentId, userId, expiresIn = 3600) {
        const document = await Document.findById(documentId);
        if (!document) {
            throw new Error('Document not found');
        }

        await this._checkPermission(document, userId, 'download');

        // Audit log
        await AuditLog.logAction({
            action: 'DOWNLOAD_DOCUMENT',
            entityType: 'Document',
            entityId: document._id,
            userId,
            description: `Generated download URL for: ${document.originalName}`,
        });

        return this.storage.getSignedUrl(document.storageKey, expiresIn);
    }

    /**
     * Create a new version of a document
     */
    async createVersion(documentId, userId, file, changeNote = '') {
        const oldDocument = await Document.findById(documentId);
        if (!oldDocument) {
            throw new Error('Document not found');
        }

        await this._checkPermission(oldDocument, userId, 'edit');

        // Mark old version as not latest
        oldDocument.isLatestVersion = false;
        await oldDocument.save();

        // Upload new file
        const storageResult = await this.storage.upload(
            file,
            oldDocument.originalName,
            oldDocument.entityType.toLowerCase(),
            {
                entityType: oldDocument.entityType,
                entityId: oldDocument.entityId,
                uploadedBy: userId,
                mimeType: oldDocument.mimeType,
            }
        );

        // Create new version
        const newDocument = await Document.create({
            filename: storageResult.filename,
            originalName: oldDocument.originalName,
            storageKey: storageResult.key,
            storageUrl: storageResult.url,
            fileSize: storageResult.size,
            fileHash: storageResult.hash,
            mimeType: oldDocument.mimeType,
            uploadedBy: userId,
            entityType: oldDocument.entityType,
            entityId: oldDocument.entityId,
            description: oldDocument.description,
            tags: oldDocument.tags,
            isPublic: oldDocument.isPublic,
            version: oldDocument.version + 1,
            isLatestVersion: true,
            previousVersion: oldDocument._id,
            changeNote: changeNote || '',
        });

        // Update references
        oldDocument.nextVersion = newDocument._id;
        await oldDocument.save();

        // Audit log
        await AuditLog.logAction({
            action: 'CREATE_VERSION',
            entityType: 'Document',
            entityId: newDocument._id,
            userId,
            description: `New version ${newDocument.version} of: ${newDocument.originalName}`,
            changes: {
                version: newDocument.version,
                changeNote: newDocument.changeNote,
                previousVersion: oldDocument._id,
            },
        });

        return newDocument;
    }

    /**
     * Get version history
     */
    async getVersionHistory(documentId, userId) {
        // Find the latest version
        const latest = await Document.findOne({
            $or: [
                { _id: documentId },
                { documentId: documentId }, // For backwards compatibility
            ],
            isLatestVersion: true,
        });

        if (!latest) {
            throw new Error('Document not found');
        }

        await this._checkPermission(latest, userId, 'read');

        // Get all versions
        const versions = [];
        let current = latest;
        while (current) {
            const version = await Document.findById(current._id)
                .populate('uploadedBy', 'name email');
            versions.push(version);
            current = current.previousVersion ? await Document.findById(current.previousVersion) : null;
        }

        return versions;
    }

    /**
     * Search documents (full-text)
     */
    async searchDocuments(userId, query, filters = {}) {
        // This would integrate with Elasticsearch/OpenSearch
        // For now, use MongoDB text search
        const searchQuery = this._buildSearchQuery({
            userId: userId,
            search: query,
            ...filters,
        });

        // Add text score
        const documents = await Document.find(
            searchQuery,
            { score: { $meta: 'textScore' } }
        )
            .populate('uploadedBy', 'name email')
            .sort({ score: { $meta: 'textScore' } })
            .limit(50);

        return documents;
    }

    /**
     * Get document statistics
     */
    async getStats(userId) {
        const query = this._buildSearchQuery({ userId });

        const stats = await Document.aggregate([
            { $match: query },
            {
                $group: {
                    _id: null,
                    totalDocuments: { $sum: 1 },
                    totalSize: { $sum: '$fileSize' },
                    versions: { $sum: '$version' },
                    byEntityType: {
                        $push: '$entityType'
                    }
                }
            }
        ]);

        return stats[0] || {
            totalDocuments: 0,
            totalSize: 0,
            versions: 0,
            byEntityType: [],
        };
    }

    // Private helper methods

    async _validateEntity(entityType, entityId) {
        if (!entityType || !entityId) return;

        const models = {
            case: Case,
            client: 'Client', // Would need to import
            task: 'Task',
            hearing: 'Hearing',
        };

        const model = models[entityType.toLowerCase()];
        if (model) {
            const entity = await model.findById(entityId);
            if (!entity) {
                throw new Error(`${entityType} not found: ${entityId}`);
            }
        }
    }

    async _checkPermission(document, userId, action) {
        // Super admin can do anything
        const user = await User.findById(userId);
        if (user && user.role === 'super_admin') {
            return;
        }

        // Uploader has full access
        if (document.uploadedBy.toString() === userId) {
            return;
        }

        // Public documents are readable
        if (action === 'read' && document.isPublic) {
            return;
        }

        // Check entity-level permissions
        if (document.entityType && document.entityId) {
            // Would check if user has access to the entity
            // For now, check if user is assigned to the case
            if (document.entityType === 'case') {
                const caseDoc = await Case.findById(document.entityId);
                if (caseDoc && caseDoc.team && caseDoc.team.includes(userId)) {
                    return;
                }
            }
        }

        throw new Error(`Permission denied: ${action} on document ${document._id}`);
    }

    _buildSearchQuery({ userId, entityType, entityId, search, tags, uploadedBy }) {
        const query = {};

        // User access filter - show documents user can access
        if (userId) {
            // This is simplified - would need proper permission logic
            query.$or = [
                { uploadedBy: userId },
                { isPublic: true },
            ];
        }

        // Entity filter
        if (entityType) {
            query.entityType = entityType;
        }
        if (entityId) {
            query.entityId = entityId;
        }

        // Search
        if (search) {
            query.$text = { $search: search };
        }

        // Tags
        if (tags && tags.length > 0) {
            query.tags = { $in: tags };
        }

        // Uploaded by
        if (uploadedBy) {
            query.uploadedBy = uploadedBy;
        }

        return query;
    }

    async _triggerBackgroundProcessing(document) {
        // Queue OCR job
        // Queue AI analysis job
        // Queue indexing job
        // This would be implemented with a job queue system (BullMQ, RabbitMQ, etc.)
        // For now, just log
        console.log(`[DocumentService] Background processing triggered for document ${document._id}`);

        // In a real implementation:
        // await queue.add('ocr', { documentId: document._id });
        // await queue.add('ai-analysis', { documentId: document._id });
        // await queue.add('indexing', { documentId: document._id });
    }

    async _notifyUpload(document) {
        // Notify relevant users about the upload
        // This would depend on the entity type and users with access
        // For now, notify the uploader
        await Notification.create({
            recipient: document.uploadedBy,
            type: 'document_uploaded',
            title: 'Document uploaded',
            message: `Uploaded: ${document.originalName}`,
            relatedDocument: document._id,
        });
    }
}

module.exports = DocumentService;