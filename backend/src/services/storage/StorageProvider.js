// backend/src/services/storage/StorageProvider.js
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

/**
 * Base Storage Provider Interface
 * All storage providers must implement these methods
 */
class StorageProvider {
    /**
     * Upload a file to storage
     * @param {Buffer|Stream} file - File data
     * @param {string} filename - Original filename
     * @param {string} path - Storage path (optional)
     * @param {Object} metadata - Additional metadata
     * @returns {Promise<{url: string, key: string, size: number, hash: string}>}
     */
    async upload(file, filename, path = '', metadata = {}) {
        throw new Error('upload() must be implemented by subclass');
    }

    /**
     * Download a file from storage
     * @param {string} key - Storage key/identifier
     * @returns {Promise<Stream>} - File stream
     */
    async download(key) {
        throw new Error('download() must be implemented by subclass');
    }

    /**
     * Delete a file from storage
     * @param {string} key - Storage key/identifier
     * @returns {Promise<void>}
     */
    async delete(key) {
        throw new Error('delete() must be implemented by subclass');
    }

    /**
     * Generate a signed URL for temporary access
     * @param {string} key - Storage key/identifier
     * @param {number} expiresIn - Expiry time in seconds
     * @returns {Promise<string>} - Signed URL
     */
    async getSignedUrl(key, expiresIn = 3600) {
        throw new Error('getSignedUrl() must be implemented by subclass');
    }

    /**
     * Check if a file exists
     * @param {string} key - Storage key/identifier
     * @returns {Promise<boolean>}
     */
    async exists(key) {
        throw new Error('exists() must be implemented by subclass');
    }

    /**
     * Get file metadata
     * @param {string} key - Storage key/identifier
     * @returns {Promise<Object>}
     */
    async getMetadata(key) {
        throw new Error('getMetadata() must be implemented by subclass');
    }

    /**
     * Generate a unique storage key
     * @param {string} filename - Original filename
     * @param {string} entityType - Type of entity (case, client, etc.)
     * @param {string} entityId - Entity ID
     * @returns {string} - Storage key
     */
    generateKey(filename, entityType, entityId) {
        const timestamp = Date.now();
        const random = crypto.randomBytes(8).toString('hex');
        const extension = path.extname(filename);
        const baseName = path.basename(filename, extension);
        const sanitized = baseName.replace(/[^a-zA-Z0-9]/g, '_');
        return `${entityType}/${entityId}/${timestamp}-${random}-${sanitized}${extension}`;
    }

    /**
     * Calculate file hash (SHA-256)
     * @param {Buffer} data - File data
     * @returns {string} - SHA-256 hash
     */
    calculateHash(data) {
        return crypto.createHash('sha256').update(data).digest('hex');
    }
}

module.exports = StorageProvider;