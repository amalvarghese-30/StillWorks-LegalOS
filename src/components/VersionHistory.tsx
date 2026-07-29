// src/components/VersionHistory.tsx
import { useState, useEffect } from 'react';
import {
    ChevronDown,
    ChevronUp,
    Download,
    RotateCcw,
    GitBranch,
    User,
    Calendar,
    FileText,
    Loader2
} from 'lucide-react';
import { useDocuments, DocumentVersion } from '@/lib/documents';
import { Avatar, Badge, Btn, Panel } from './page';
import { pushToast } from './enterprise';

interface VersionHistoryProps {
    documentId: string;
    onVersionSelect?: (version: DocumentVersion) => void;
    onRestore?: (version: DocumentVersion) => void;
    className?: string;
}

export function VersionHistory({
    documentId,
    onVersionSelect,
    onRestore,
    className = '',
}: VersionHistoryProps) {
    const { getVersionHistory, download } = useDocuments();
    const [versions, setVersions] = useState<DocumentVersion[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState(true);

    useEffect(() => {
        loadVersions();
    }, [documentId]);

    const loadVersions = async () => {
        setLoading(true);
        try {
            const data = await getVersionHistory(documentId);
            setVersions(data);
        } catch (error) {
            pushToast({
                tone: 'error',
                title: 'Failed to load version history',
                description: error instanceof Error ? error.message : 'Unknown error',
            });
        } finally {
            setLoading(false);
        }
    };

    const handleDownload = async (versionId: string, filename: string) => {
        try {
            await download(versionId, filename);
        } catch (error) {
            pushToast({
                tone: 'error',
                title: 'Download failed',
                description: error instanceof Error ? error.message : 'Unknown error',
            });
        }
    };

    const handleRestore = async (version: DocumentVersion) => {
        if (onRestore) {
            onRestore(version);
        } else {
            pushToast({
                tone: 'info',
                title: 'Restore version',
                description: `Would restore version ${version.version} of this document.`,
            });
        }
    };

    const formatDate = (date: string) => {
        return new Date(date).toLocaleString(undefined, {
            dateStyle: 'medium',
            timeStyle: 'short',
        });
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
        );
    }

    if (versions.length === 0) {
        return (
            <div className="text-center py-8 text-muted-foreground">
                No version history available
            </div>
        );
    }

    return (
        <div className={className}>
            <button
                onClick={() => setExpanded(!expanded)}
                className="flex w-full items-center justify-between p-2 hover:bg-surface rounded-md"
            >
                <div className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4 text-muted-foreground" />
                    <span className="font-medium">Version History</span>
                    <Badge tone="neutral">{versions.length} versions</Badge>
                </div>
                {expanded ? (
                    <ChevronUp className="h-4 w-4 text-muted-foreground" />
                ) : (
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                )}
            </button>

            {expanded && (
                <div className="mt-2 space-y-2">
                    {versions.map((version) => (
                        <div
                            key={version.id}
                            className={`rounded-lg border p-3 ${version.isLatestVersion
                                ? 'border-primary/30 bg-primary/5'
                                : 'border-border bg-surface'
                                }`}
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2">
                                        <span className="font-mono text-sm font-semibold">
                                            v{version.version}
                                        </span>
                                        {version.isLatestVersion && (
                                            <Badge tone="primary">Latest</Badge>
                                        )}
                                    </div>
                                    <div className="mt-1 flex items-center gap-3 text-xs text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <User className="h-3 w-3" />
                                            {version.uploadedBy.name}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {formatDate(version.createdAt)}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <FileText className="h-3 w-3" />
                                            {formatFileSize(version.fileSize)}
                                        </span>
                                    </div>
                                    {version.changeNote && (
                                        <div className="mt-1 text-xs text-foreground">
                                            {version.changeNote}
                                        </div>
                                    )}
                                </div>

                                <div className="flex items-center gap-1 ml-4">
                                    <Btn
                                        variant="ghost"
                                        size="sm"
                                        onClick={() => handleDownload(version.id, version.originalName)}
                                        title="Download"
                                    >
                                        <Download className="h-3.5 w-3.5" />
                                    </Btn>
                                    {!version.isLatestVersion && (
                                        <Btn
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleRestore(version)}
                                            title="Restore this version"
                                        >
                                            <RotateCcw className="h-3.5 w-3.5" />
                                        </Btn>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

function formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}