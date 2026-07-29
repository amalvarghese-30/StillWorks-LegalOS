// backend/src/routes/documentRoutes.js
const express = require('express');
const DocumentController = require('../controllers/documentController');
const { protect, authorize } = require('../middleware/authMiddleware');

const router = express.Router();

// Initialize controller with config
const config = {
    provider: process.env.STORAGE_PROVIDER || 'local',
    bucket: process.env.S3_BUCKET,
    region: process.env.AWS_REGION,
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    basePath: process.env.STORAGE_PATH || './uploads',
};

const documentController = new DocumentController(config);

// All routes require authentication
router.use(protect);

// Document routes
router.post(
    '/upload',
    documentController.uploadMiddleware,
    documentController.uploadDocument
);

router.get('/', documentController.listDocuments);
router.get('/search', documentController.searchDocuments);
router.get('/stats', documentController.getStats);

router.get('/:id', documentController.getDocument);
router.put('/:id', documentController.updateDocument);
router.delete('/:id', documentController.deleteDocument);

router.get('/:id/download', documentController.downloadDocument);
router.get('/:id/download-url', documentController.getDownloadUrl);

router.post(
    '/:id/version',
    documentController.uploadMiddleware,
    documentController.createVersion
);
router.get('/:id/versions', documentController.getVersionHistory);

// Admin-only routes
router.use('/admin', authorize('admin', 'super_admin'));
router.get('/admin/stats', documentController.getStats);

module.exports = router;