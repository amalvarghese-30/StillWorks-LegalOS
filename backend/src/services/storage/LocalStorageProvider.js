// backend/src/services/storage/LocalStorageProvider.js
const fs = require('fs');
const path = require('path');
const stream = require('stream');
const { promisify } = require('util');
const StorageProvider = require('./StorageProvider');

const pipeline = promisify(stream.pipeline);

class LocalStorageProvider extends StorageProvider {
    constructor(basePath = './uploads') {
        super();
        this.basePath = path.resolve(basePath);
        this._ensureDirectory(this.basePath);
    }

    _ensureDirectory(dir) {
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
    }

    _getFullPath(key) {
        const fullPath = path.join(this.basePath, key);
        const dir = path.dirname(fullPath);
        this._ensureDirectory(dir);
        return fullPath;
    }

    async upload(file, filename, pathPrefix = '', metadata = {}) {
        const key = this.generateKey(filename, metadata.entityType || 'general', metadata.entityId || 'unknown');
        const fullPath = this._getFullPath(key);

        // Calculate hash
        let fileData;
        let fileSize;

        if (Buffer.isBuffer(file)) {
            fileData = file;
            fileSize = file.length;
        } else if (file.pipe) {
            // Handle stream
            const chunks = [];
            await new Promise((resolve, reject) => {
                file.on('data', chunk => chunks.push(chunk));
                file.on('end', resolve);
                file.on('error', reject);
            });
            fileData = Buffer.concat(chunks);
            fileSize = fileData.length;
        } else if (file.path) {
            fileData = fs.readFileSync(file.path);
            fileSize = fileData.length;
        } else {
            throw new Error('Unsupported file type');
        }

        const hash = this.calculateHash(fileData);

        // Write file
        fs.writeFileSync(fullPath, fileData);

        return {
            url: `/api/documents/download/${key}`,
            key,
            size: fileSize,
            hash,
            filename,
            path: fullPath,
        };
    }

    async download(key) {
        const fullPath = this._getFullPath(key);
        if (!fs.existsSync(fullPath)) {
            throw new Error(`File not found: ${key}`);
        }
        return fs.createReadStream(fullPath);
    }

    async delete(key) {
        const fullPath = this._getFullPath(key);
        if (fs.existsSync(fullPath)) {
            fs.unlinkSync(fullPath);
        }
        // Clean up empty directories
        const dir = path.dirname(fullPath);
        try {
            const files = fs.readdirSync(dir);
            if (files.length === 0) {
                fs.rmdirSync(dir);
            }
        } catch (e) {
            // Ignore
        }
    }

    async getSignedUrl(key, expiresIn = 3600) {
        // For local storage, return a direct URL with a token
        const token = this._generateToken(key, expiresIn);
        return `/api/documents/download/${key}?token=${token}`;
    }

    async exists(key) {
        const fullPath = this._getFullPath(key);
        return fs.existsSync(fullPath);
    }

    async getMetadata(key) {
        const fullPath = this._getFullPath(key);
        if (!fs.existsSync(fullPath)) {
            throw new Error(`File not found: ${key}`);
        }
        const stats = fs.statSync(fullPath);
        return {
            size: stats.size,
            created: stats.birthtime,
            modified: stats.mtime,
            key,
        };
    }

    _generateToken(key, expiresIn) {
        // Simple token generation for local storage
        const data = `${key}:${expiresIn}:${Date.now()}`;
        return Buffer.from(data).toString('base64');
    }

    /**
     * Verify a token
     * @param {string} key - Storage key
     * @param {string} token - Token to verify
     * @returns {boolean}
     */
    verifyToken(key, token) {
        try {
            const decoded = Buffer.from(token, 'base64').toString();
            const [storedKey, expiresIn, timestamp] = decoded.split(':');
            if (storedKey !== key) return false;
            const age = (Date.now() - parseInt(timestamp)) / 1000;
            return age < parseInt(expiresIn);
        } catch (e) {
            return false;
        }
    }
}

module.exports = LocalStorageProvider;