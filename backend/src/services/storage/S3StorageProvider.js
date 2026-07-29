// backend/src/services/storage/S3StorageProvider.js
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand, GetObjectCommandInput } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const stream = require('stream');
const StorageProvider = require('./StorageProvider');

class S3StorageProvider extends StorageProvider {
    constructor(config) {
        super();
        this.bucket = config.bucket;
        this.region = config.region || 'ap-south-1';
        this.endpoint = config.endpoint;
        this.accessKeyId = config.accessKeyId;
        this.secretAccessKey = config.secretAccessKey;
        this.prefix = config.prefix || '';

        this.client = new S3Client({
            region: this.region,
            endpoint: this.endpoint,
            credentials: {
                accessKeyId: this.accessKeyId,
                secretAccessKey: this.secretAccessKey,
            },
        });
    }

    _getKey(storageKey) {
        return this.prefix ? `${this.prefix}/${storageKey}` : storageKey;
    }

    async upload(file, filename, pathPrefix = '', metadata = {}) {
        const key = this.generateKey(filename, metadata.entityType || 'general', metadata.entityId || 'unknown');
        const fullKey = this._getKey(key);

        let fileData;
        let fileSize;

        if (Buffer.isBuffer(file)) {
            fileData = file;
            fileSize = file.length;
        } else if (file.path) {
            fileData = require('fs').readFileSync(file.path);
            fileSize = fileData.length;
        } else {
            throw new Error('Unsupported file type');
        }

        const hash = this.calculateHash(fileData);

        const command = new PutObjectCommand({
            Bucket: this.bucket,
            Key: fullKey,
            Body: fileData,
            ContentType: metadata.mimeType || 'application/octet-stream',
            Metadata: {
                'filename': filename,
                'entity-type': metadata.entityType || 'general',
                'entity-id': metadata.entityId || 'unknown',
                'uploaded-by': metadata.uploadedBy || 'system',
                'hash': hash,
                'original-name': filename,
            },
        });

        await this.client.send(command);

        const url = `${process.env.STORAGE_URL || ''}/${this.bucket}/${fullKey}`;

        return {
            url,
            key: fullKey,
            size: fileSize,
            hash,
            filename,
        };
    }

    async download(key) {
        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });

        const response = await this.client.send(command);

        // Create a readable stream from the response body
        if (response.Body) {
            return response.Body;
        }
        throw new Error('Failed to download file');
    }

    async delete(key) {
        const command = new DeleteObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });
        await this.client.send(command);
    }

    async getSignedUrl(key, expiresIn = 3600) {
        const command = new GetObjectCommand({
            Bucket: this.bucket,
            Key: key,
        });
        return await getSignedUrl(this.client, command, { expiresIn });
    }

    async exists(key) {
        try {
            const command = new HeadObjectCommand({
                Bucket: this.bucket,
                Key: key,
            });
            await this.client.send(command);
            return true;
        } catch (error) {
            if (error.name === 'NotFound') {
                return false;
            }
            throw error;
        }
    }

    async getMetadata(key) {
        try {
            const command = new HeadObjectCommand({
                Bucket: this.bucket,
                Key: key,
            });
            const response = await this.client.send(command);
            return {
                size: response.ContentLength,
                created: response.LastModified,
                metadata: response.Metadata || {},
                contentType: response.ContentType,
            };
        } catch (error) {
            if (error.name === 'NotFound') {
                throw new Error(`File not found: ${key}`);
            }
            throw error;
        }
    }
}

module.exports = S3StorageProvider;