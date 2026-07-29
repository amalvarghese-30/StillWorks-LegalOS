// src/lib/documents.ts
import { useState, useCallback, useEffect } from 'react';
import { useAuth } from './auth';

export interface Document {
    id: string;
    originalName: string;
    filename: string;
    description: string;
    storageKey: string;
    storageUrl: string;
    fileSize: number;
    fileHash: string;
    mimeType: string;
    entityType: 'case' | 'client' | 'task' | 'hearing' | 'general';
    entityId: string;
    uploadedBy: {
        id: string;
        name: string;
        email: string;
    };
    isPublic: boolean;
    tags: string[];
    metadata: Record<string, any>;
    version: number;
    isLatestVersion: boolean;
    previousVersion?: string;
    nextVersion?: string;
    changeNote: string;
    status: 'draft' | 'review' | 'approved' | 'rejected' | 'archived';
    ocrStatus: 'pending' | 'processing' | 'completed' | 'failed';
    ocrText?: string;
    aiStatus: 'pending' | 'processing' | 'completed' | 'failed';
    aiSummary?: string;
    aiMetadata?: Record<string, any>;
    viewCount: number;
    downloadCount: number;
    createdAt: string;
    updatedAt: string;
}

export interface DocumentVersion {
    id: string;
    version: number;
    originalName: string;
    fileSize: number;
    changeNote: string;
    uploadedBy: {
        id: string;
        name: string;
    };
    createdAt: string;
    isLatestVersion: boolean;
}

export interface DocumentUploadData {
    file: File;
    entityType: string;
    entityId: string;
    description?: string;
    tags?: string[];
    isPublic?: boolean;
}

// API service for documents
export class DocumentAPI {
    private baseUrl: string;

    constructor(baseUrl = '/api/documents') {
        this.baseUrl = baseUrl;
    }

    async upload(data: DocumentUploadData): Promise<Document> {
        const formData = new FormData();
        formData.append('file', data.file);
        formData.append('entityType', data.entityType);
        formData.append('entityId', data.entityId);
        if (data.description) {
            formData.append('description', data.description);
        }
        if (data.tags) {
            formData.append('tags', JSON.stringify(data.tags));
        }
        if (data.isPublic !== undefined) {
            formData.append('isPublic', String(data.isPublic));
        }

        const response = await fetch(`${this.baseUrl}/upload`, {
            method: 'POST',
            body: formData,
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to upload document');
        }

        const result = await response.json();
        return result.data;
    }

    async getList(params: {
        entityType?: string;
        entityId?: string;
        search?: string;
        tags?: string[];
        page?: number;
        limit?: number;
        sortBy?: string;
        sortOrder?: 'asc' | 'desc';
    }): Promise<{
        documents: Document[];
        total: number;
        page: number;
        totalPages: number;
    }> {
        const searchParams = new URLSearchParams();
        if (params.entityType) searchParams.append('entityType', params.entityType);
        if (params.entityId) searchParams.append('entityId', params.entityId);
        if (params.search) searchParams.append('search', params.search);
        if (params.tags) searchParams.append('tags', params.tags.join(','));
        if (params.page) searchParams.append('page', String(params.page));
        if (params.limit) searchParams.append('limit', String(params.limit));
        if (params.sortBy) searchParams.append('sortBy', params.sortBy);
        if (params.sortOrder) searchParams.append('sortOrder', params.sortOrder);

        const response = await fetch(`${this.baseUrl}?${searchParams}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to fetch documents');
        }

        return response.json();
    }

    async getById(id: string): Promise<Document> {
        const response = await fetch(`${this.baseUrl}/${id}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to fetch document');
        }

        const result = await response.json();
        return result.data;
    }

    async update(id: string, data: Partial<Document>): Promise<Document> {
        const response = await fetch(`${this.baseUrl}/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            credentials: 'include',
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to update document');
        }

        const result = await response.json();
        return result.data;
    }

    async delete(id: string): Promise<void> {
        const response = await fetch(`${this.baseUrl}/${id}`, {
            method: 'DELETE',
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to delete document');
        }
    }

    async download(id: string, filename?: string): Promise<void> {
        const response = await fetch(`${this.baseUrl}/${id}/download`, {
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to download document');
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename || 'document';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    async getDownloadUrl(id: string, expiresIn?: number): Promise<string> {
        const params = new URLSearchParams();
        if (expiresIn) params.append('expiresIn', String(expiresIn));

        const response = await fetch(`${this.baseUrl}/${id}/download-url?${params}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to get download URL');
        }

        const result = await response.json();
        return result.data.url;
    }

    async createVersion(id: string, file: File, changeNote?: string): Promise<Document> {
        const formData = new FormData();
        formData.append('file', file);
        if (changeNote) {
            formData.append('changeNote', changeNote);
        }

        const response = await fetch(`${this.baseUrl}/${id}/version`, {
            method: 'POST',
            body: formData,
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to create version');
        }

        const result = await response.json();
        return result.data;
    }

    async getVersionHistory(id: string): Promise<DocumentVersion[]> {
        const response = await fetch(`${this.baseUrl}/${id}/versions`, {
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to fetch version history');
        }

        const result = await response.json();
        return result.data.versions;
    }

    async search(query: string, filters?: Record<string, any>): Promise<Document[]> {
        const params = new URLSearchParams({ q: query });
        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value !== undefined && value !== null) {
                    params.append(key, String(value));
                }
            });
        }

        const response = await fetch(`${this.baseUrl}/search?${params}`, {
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to search documents');
        }

        const result = await response.json();
        return result.data;
    }

    async getStats(): Promise<{
        totalDocuments: number;
        totalSize: number;
        versions: number;
    }> {
        const response = await fetch(`${this.baseUrl}/stats`, {
            credentials: 'include',
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.message || 'Failed to fetch document stats');
        }

        const result = await response.json();
        return result.data;
    }
}

// React hook for document management
export function useDocuments() {
    const { user } = useAuth();
    const [api] = useState(() => new DocumentAPI());
    const [documents, setDocuments] = useState<Document[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    const loadDocuments = useCallback(async (params?: {
        entityType?: string;
        entityId?: string;
        search?: string;
        tags?: string[];
        page?: number;
        limit?: number;
    }) => {
        if (!user) return;

        setLoading(true);
        setError(null);

        try {
            const result = await api.getList({
                ...params,
                page: params?.page || page,
            });

            setDocuments(result.documents);
            setTotal(result.total);
            setPage(result.page);
            setTotalPages(result.totalPages);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load documents');
        } finally {
            setLoading(false);
        }
    }, [user, page, api]);

    const upload = useCallback(async (data: DocumentUploadData) => {
        if (!user) throw new Error('User not authenticated');

        const doc = await api.upload(data);
        await loadDocuments();
        return doc;
    }, [user, api, loadDocuments]);

    const update = useCallback(async (id: string, data: Partial<Document>) => {
        const doc = await api.update(id, data);
        await loadDocuments();
        return doc;
    }, [api, loadDocuments]);

    const remove = useCallback(async (id: string) => {
        await api.delete(id);
        await loadDocuments();
    }, [api, loadDocuments]);

    const download = useCallback(async (id: string, filename?: string) => {
        await api.download(id, filename);
    }, [api]);

    const createVersion = useCallback(async (id: string, file: File, changeNote?: string) => {
        const doc = await api.createVersion(id, file, changeNote);
        await loadDocuments();
        return doc;
    }, [api, loadDocuments]);

    const getVersionHistory = useCallback(async (id: string) => {
        return await api.getVersionHistory(id);
    }, [api]);

    const search = useCallback(async (query: string, filters?: Record<string, any>) => {
        return await api.search(query, filters);
    }, [api]);

    const getStats = useCallback(async () => {
        return await api.getStats();
    }, [api]);

    return {
        documents,
        loading,
        error,
        total,
        page,
        totalPages,
        loadDocuments,
        upload,
        update,
        remove,
        download,
        createVersion,
        getVersionHistory,
        search,
        getStats,
    };
}