// backend/src/services/storage/index.js
const LocalStorageProvider = require('./LocalStorageProvider');
const S3StorageProvider = require('./S3StorageProvider');

/**
 * Create a storage provider based on configuration
 * @param {Object} config - Storage configuration
 * @returns {StorageProvider}
 */
function createStorageProvider(config) {
    const provider = config.provider || 'local';

    switch (provider) {
        case 's3':
            return new S3StorageProvider({
                bucket: config.bucket,
                region: config.region,
                endpoint: config.endpoint,
                accessKeyId: config.accessKeyId,
                secretAccessKey: config.secretAccessKey,
                prefix: config.prefix,
            });
        case 'local':
        default:
            return new LocalStorageProvider(config.basePath || './uploads');
    }
}

module.exports = {
    StorageProvider,
    LocalStorageProvider,
    S3StorageProvider,
    createStorageProvider,
};