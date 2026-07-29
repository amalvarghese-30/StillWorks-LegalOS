// backend/src/controllers/documentController.js
const DocumentService = require('../services/DocumentService');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Configure storage for multer
const uploadStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path.join(__dirname, '../../tmp/uploads');
        if (!fs.existsSync(uploadDir)) {
            fs.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const unique = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, unique + path.extname(file.originalname));
    }
});

// File filter
const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'application/vnd.ms-excel',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        'application/vnd.ms-powerpoint',
        'application/vnd.openxmlformats-officedocument.presentationml.presentation',
        'text/plain',
        'image/jpeg',
        'image/png',
        'image/gif',
        'image/tiff',
        'application/zip',
        'application/x-zip-compressed',
        'application/x-rar-compressed',
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error(`File type not allowed: ${file.mimetype}`), false);
    }
};

const upload = multer({
    storage: uploadStorage,
    fileFilter: fileFilter,
    limits: {
        fileSize: 50 * 1024 * 1024, // 50MB
    },
});

class DocumentController {
    constructor(config) {
        this.documentService = new DocumentService(config);
        this.uploadMiddleware = upload.single('file');
    }

    /**
     * Upload a document
     */
    uploadDocument = async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'No file uploaded',
                });
            }

            const {
                description,
                entityType,
                entityId,
                tags,
                isPublic,
            } = req.body;

            // Validate required fields
            if (!entityType || !entityId) {
                return res.status(400).json({
                    success: false,
                    message: 'entityType and entityId are required',
                });
            }

            // Parse tags
            let parsedTags = [];
            if (tags) {
                try {
                    parsedTags = JSON.parse(tags);
                } catch (e) {
                    parsedTags = tags.split(',').map(t => t.trim());
                }
            }

            const document = await this.documentService.uploadDocument({
                file: req.file,
                filename: req.file.originalname,
                mimeType: req.file.mimetype,
                entityType,
                entityId,
                uploadedBy: req.user.id,
                description,
                tags: parsedTags,
                isPublic: isPublic === 'true' || isPublic === true,
            });

            // Clean up temp file
            fs.unlink(req.file.path, () => { });

            res.status(201).json({
                success: true,
                message: 'Document uploaded successfully',
                data: document,
            });
        } catch (error) {
            // Clean up temp file
            if (req.file) {
                fs.unlink(req.file.path, () => { });
            }

            res.status(500).json({
                success: false,
                message: error.message || 'Failed to upload document',
            });
        }
    };

    /**
     * Get document by ID
     */
    getDocument = async (req, res) => {
        try {
            const document = await this.documentService.getDocument(
                req.params.id,
                req.user.id
            );

            res.json({
                success: true,
                data: document,
            });
        } catch (error) {
            res.status(error.message === 'Document not found' ? 404 : 403).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * List documents
     */
    listDocuments = async (req, res) => {
        try {
            const {
                entityType,
                entityId,
                search,
                tags,
                uploadedBy,
                page = 1,
                limit = 20,
                sortBy = 'createdAt',
                sortOrder = 'desc',
            } = req.query;

            const result = await this.documentService.listDocuments({
                userId: req.user.id,
                entityType,
                entityId,
                search,
                tags: tags ? tags.split(',') : undefined,
                uploadedBy,
                page: parseInt(page),
                limit: parseInt(limit),
                sortBy,
                sortOrder,
            });

            res.json({
                success: true,
                ...result,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * Update document metadata
     */
    updateDocument = async (req, res) => {
        try {
            const { id } = req.params;
            const updates = req.body;

            const document = await this.documentService.updateDocument(
                id,
                req.user.id,
                updates
            );

            res.json({
                success: true,
                message: 'Document updated successfully',
                data: document,
            });
        } catch (error) {
            res.status(error.message === 'Document not found' ? 404 : 403).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * Delete document
     */
    deleteDocument = async (req, res) => {
        try {
            await this.documentService.deleteDocument(
                req.params.id,
                req.user.id
            );

            res.json({
                success: true,
                message: 'Document deleted successfully',
            });
        } catch (error) {
            res.status(error.message === 'Document not found' ? 404 : 403).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * Download document
     */
    downloadDocument = async (req, res) => {
        try {
            const { id } = req.params;
            const { token } = req.query;

            // If token is provided, use it for permission
            // Otherwise, check user permissions

            let result;
            if (token) {
                // Verify token and get document
                const document = await Document.findById(id);
                if (!document) {
                    return res.status(404).json({
                        success: false,
                        message: 'Document not found',
                    });
                }
                // Token verification would be implemented here
                result = await this.documentService.downloadDocument(id, null);
            } else {
                result = await this.documentService.downloadDocument(id, req.user.id);
            }

            res.setHeader('Content-Type', result.mimeType);
            res.setHeader('Content-Disposition', `attachment; filename="${encodeURIComponent(result.filename)}"`);
            res.setHeader('Content-Length', result.size);

            result.stream.pipe(res);
        } catch (error) {
            res.status(error.message === 'Document not found' ? 404 : 403).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * Get download URL (signed)
     */
    getDownloadUrl = async (req, res) => {
        try {
            const { id } = req.params;
            const { expiresIn = 3600 } = req.query;

            const url = await this.documentService.getDownloadUrl(
                id,
                req.user.id,
                parseInt(expiresIn)
            );

            res.json({
                success: true,
                data: { url },
            });
        } catch (error) {
            res.status(error.message === 'Document not found' ? 404 : 403).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * Create new version
     */
    createVersion = async (req, res) => {
        try {
            if (!req.file) {
                return res.status(400).json({
                    success: false,
                    message: 'No file uploaded',
                });
            }

            const { changeNote } = req.body;

            const document = await this.documentService.createVersion(
                req.params.id,
                req.user.id,
                req.file,
                changeNote || ''
            );

            // Clean up temp file
            fs.unlink(req.file.path, () => { });

            res.json({
                success: true,
                message: 'New version created successfully',
                data: document,
            });
        } catch (error) {
            if (req.file) {
                fs.unlink(req.file.path, () => { });
            }
            res.status(error.message === 'Document not found' ? 404 : 403).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * Get version history
     */
    getVersionHistory = async (req, res) => {
        try {
            const versions = await this.documentService.getVersionHistory(
                req.params.id,
                req.user.id
            );

            res.json({
                success: true,
                data: { versions },
            });
        } catch (error) {
            res.status(error.message === 'Document not found' ? 404 : 403).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * Search documents
     */
    searchDocuments = async (req, res) => {
        try {
            const { q, ...filters } = req.query;

            if (!q) {
                return res.status(400).json({
                    success: false,
                    message: 'Search query (q) is required',
                });
            }

            const results = await this.documentService.searchDocuments(
                req.user.id,
                q,
                filters
            );

            res.json({
                success: true,
                data: results,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    };

    /**
     * Get document statistics
     */
    getStats = async (req, res) => {
        try {
            const stats = await this.documentService.getStats(req.user.id);

            res.json({
                success: true,
                data: stats,
            });
        } catch (error) {
            res.status(500).json({
                success: false,
                message: error.message,
            });
        }
    };
}

module.exports = DocumentController;