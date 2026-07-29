// src/components/DocumentUpload.tsx
import { useState, useRef, DragEvent } from 'react';
import {
    Upload,
    X,
    FileText,
    CheckCircle2,
    AlertCircle,
    Loader2,
    Tag,
    Lock,
    Globe,
    Plus
} from 'lucide-react';
import { useDocuments } from '@/lib/documents';
import { Badge, Btn, Panel } from './page';
import { pushToast } from './enterprise';

interface UploadFile {
    id: string;
    file: File;
    name: string;
    size: number;
    progress: number;
    status: 'pending' | 'uploading' | 'completed' | 'error';
    error?: string;
}

interface DocumentUploadProps {
    entityType: 'case' | 'client' | 'task' | 'hearing' | 'general';
    entityId: string;
    onUploadComplete?: (document: any) => void;
    tags?: string[];
    className?: string;
}

export function DocumentUpload({
    entityType,
    entityId,
    onUploadComplete,
    tags = [],
    className = ''
}: DocumentUploadProps) {
    const { upload } = useDocuments();
    const [files, setFiles] = useState<UploadFile[]>([]);
    const [isDragOver, setIsDragOver] = useState(false);
    const [isPublic, setIsPublic] = useState(false);
    const [description, setDescription] = useState('');
    const [documentTags, setDocumentTags] = useState<string[]>(tags);
    const [newTag, setNewTag] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFiles = (fileList: FileList | null) => {
        if (!fileList) return;

        const newFiles: UploadFile[] = Array.from(fileList).map(file => ({
            id: Math.random().toString(36).slice(2),
            file,
            name: file.name,
            size: file.size,
            progress: 0,
            status: 'pending' as const,
        }));

        setFiles(prev => [...prev, ...newFiles]);
    };

    const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(true);
    };

    const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
    };

    const handleDrop = (e: DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        setIsDragOver(false);
        handleFiles(e.dataTransfer.files);
    };

    const removeFile = (id: string) => {
        setFiles(prev => prev.filter(f => f.id !== id));
    };

    const addTag = () => {
        if (newTag.trim() && !documentTags.includes(newTag.trim())) {
            setDocumentTags(prev => [...prev, newTag.trim()]);
            setNewTag('');
        }
    };

    const removeTag = (tag: string) => {
        setDocumentTags(prev => prev.filter(t => t !== tag));
    };

    const uploadFile = async (uploadFile: UploadFile) => {
        try {
            // Update status
            setFiles(prev => prev.map(f =>
                f.id === uploadFile.id
                    ? { ...f, status: 'uploading' as const, progress: 30 }
                    : f
            ));

            // Start upload
            const result = await upload({
                file: uploadFile.file,
                entityType,
                entityId,
                description: description || undefined,
                tags: documentTags.length > 0 ? documentTags : undefined,
                isPublic,
            });

            // Update progress
            setFiles(prev => prev.map(f =>
                f.id === uploadFile.id
                    ? { ...f, status: 'completed' as const, progress: 100 }
                    : f
            ));

            pushToast({
                tone: 'success',
                title: 'Upload complete',
                description: `${uploadFile.name} uploaded successfully`,
            });

            onUploadComplete?.(result);
        } catch (error) {
            setFiles(prev => prev.map(f =>
                f.id === uploadFile.id
                    ? {
                        ...f,
                        status: 'error' as const,
                        error: error instanceof Error ? error.message : 'Upload failed'
                    }
                    : f
            ));

            pushToast({
                tone: 'error',
                title: 'Upload failed',
                description: error instanceof Error ? error.message : 'Failed to upload file',
            });
        }
    };

    const uploadAll = async () => {
        setIsUploading(true);

        const pendingFiles = files.filter(f => f.status === 'pending');
        for (const file of pendingFiles) {
            await uploadFile(file);
        }

        setIsUploading(false);
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes === 0) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
    };

    const totalSize = files.reduce((sum, f) => sum + f.size, 0);
    const completed = files.filter(f => f.status === 'completed').length;
    const pending = files.filter(f => f.status === 'pending').length;
    const uploading = files.filter(f => f.status === 'uploading').length;
    const errors = files.filter(f => f.status === 'error').length;

    return (
        <div className={className}>
            {/* Drop zone */}
            <div
                className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${isDragOver
                    ? 'border-primary bg-primary/5'
                    : 'border-border bg-surface hover:border-primary/50'
                    }`}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    className="hidden"
                    onChange={(e) => handleFiles(e.target.files)}
                    accept=".pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif,.tiff,.zip,.rar"
                />

                <div className="flex flex-col items-center gap-2">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Upload className="h-6 w-6" />
                    </div>
                    <div className="text-sm font-medium">
                        Drag & drop files here, or <button
                            onClick={() => fileInputRef.current?.click()}
                            className="text-primary hover:underline"
                        >
                            browse
                        </button>
                    </div>
                    <div className="text-xs text-muted-foreground">
                        Supports PDF, Word, Excel, PowerPoint, Images, and more up to 50MB
                    </div>
                </div>
            </div>

            {/* Upload metadata */}
            {files.length > 0 && (
                <div className="mt-4 space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">
                                Description (optional)
                            </label>
                            <input
                                type="text"
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Add a description..."
                                className="w-full h-8 rounded-md border border-border bg-surface px-2.5 text-sm focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-muted-foreground mb-1">
                                Access
                            </label>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => setIsPublic(false)}
                                    className={`flex items-center gap-1.5 h-8 px-3 rounded-md border text-sm ${!isPublic
                                        ? 'border-primary bg-primary/10 text-primary'
                                        : 'border-border bg-surface text-muted-foreground'
                                        }`}
                                >
                                    <Lock className="h-3.5 w-3.5" />
                                    Private
                                </button>
                                <button
                                    onClick={() => setIsPublic(true)}
                                    className={`flex items-center gap-1.5 h-8 px-3 rounded-md border text-sm ${isPublic
                                        ? 'border-primary bg-primary/10 text-primary'
                                        : 'border-border bg-surface text-muted-foreground'
                                        }`}
                                >
                                    <Globe className="h-3.5 w-3.5" />
                                    Public
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Tags */}
                    <div>
                        <label className="block text-xs font-medium text-muted-foreground mb-1">
                            Tags
                        </label>
                        <div className="flex gap-2">
                            <div className="flex-1 flex items-center gap-1.5 rounded-md border border-border bg-surface px-2">
                                <Tag className="h-3.5 w-3.5 text-muted-foreground" />
                                <input
                                    type="text"
                                    value={newTag}
                                    onChange={(e) => setNewTag(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            e.preventDefault();
                                            addTag();
                                        }
                                    }}
                                    placeholder="Add tag..."
                                    className="flex-1 h-8 bg-transparent text-sm focus:outline-none"
                                />
                            </div>
                            <button
                                onClick={addTag}
                                className="h-8 px-3 rounded-md border border-border bg-surface text-sm hover:bg-accent"
                            >
                                <Plus className="h-3.5 w-3.5" />
                            </button>
                        </div>
                        {documentTags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                                {documentTags.map(tag => (
                                    <Badge key={tag} tone="neutral" className="flex items-center gap-1">
                                        {tag}
                                        <button
                                            onClick={() => removeTag(tag)}
                                            className="hover:text-foreground"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </Badge>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* File list */}
            {files.length > 0 && (
                <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between text-sm">
                        <span className="font-medium">
                            {files.length} file{files.length > 1 ? 's' : ''} ({formatFileSize(totalSize)})
                        </span>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            {completed > 0 && <span className="text-success">✓ {completed} done</span>}
                            {uploading > 0 && <span className="text-info">⏳ {uploading} uploading</span>}
                            {pending > 0 && <span className="text-muted-foreground">⏸ {pending} pending</span>}
                            {errors > 0 && <span className="text-destructive">✕ {errors} failed</span>}
                        </div>
                    </div>

                    <div className="space-y-1.5 max-h-60 overflow-y-auto">
                        {files.map(file => (
                            <div
                                key={file.id}
                                className="flex items-center gap-3 rounded-md border border-border bg-surface p-2"
                            >
                                <FileText className="h-4 w-4 text-muted-foreground" />
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="truncate text-sm font-medium">{file.name}</span>
                                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                                            {formatFileSize(file.size)}
                                        </span>
                                    </div>
                                    {file.status === 'uploading' && (
                                        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-surface-2">
                                            <div
                                                className="h-full bg-primary transition-all"
                                                style={{ width: `${file.progress}%` }}
                                            />
                                        </div>
                                    )}
                                    {file.status === 'error' && (
                                        <div className="text-xs text-destructive">{file.error}</div>
                                    )}
                                </div>
                                <div className="flex items-center gap-1.5">
                                    {file.status === 'pending' && (
                                        <Btn
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => uploadFile(file)}
                                            disabled={isUploading}
                                        >
                                            Upload
                                        </Btn>
                                    )}
                                    {file.status === 'uploading' && (
                                        <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                                    )}
                                    {file.status === 'completed' && (
                                        <CheckCircle2 className="h-4 w-4 text-success" />
                                    )}
                                    {file.status === 'error' && (
                                        <AlertCircle className="h-4 w-4 text-destructive" />
                                    )}
                                    {(file.status === 'pending' || file.status === 'error') && (
                                        <button
                                            onClick={() => removeFile(file.id)}
                                            className="rounded p-1 text-muted-foreground hover:text-foreground hover:bg-accent"
                                        >
                                            <X className="h-3.5 w-3.5" />
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Upload actions */}
                    {pending > 0 && (
                        <div className="flex justify-end gap-2">
                            <Btn
                                variant="outline"
                                onClick={() => setFiles(prev => prev.filter(f => f.status !== 'completed' && f.status !== 'uploading'))}
                            >
                                Clear pending
                            </Btn>
                            <Btn
                                variant="primary"
                                onClick={uploadAll}
                                disabled={isUploading}
                            >
                                {isUploading ? (
                                    <>
                                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                        Uploading...
                                    </>
                                ) : (
                                    <>
                                        <Upload className="h-3.5 w-3.5" />
                                        Upload {pending} file{pending > 1 ? 's' : ''}
                                    </>
                                )}
                            </Btn>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}