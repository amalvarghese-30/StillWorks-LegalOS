// src/components/tasks/TaskComments.tsx
import { useState, useRef, useEffect } from 'react';
import { User, Reply, Edit, Trash2, Send, X, Paperclip, AtSign } from 'lucide-react';
import { Avatar, Btn, Badge } from '@/components/page';
import { useAuth } from '@/lib/auth';
import type { TaskComment } from '@/lib/db/types';

interface TaskCommentsProps {
    taskId: string;
    comments: TaskComment[];
    onAddComment: (comment: string, parentId?: string) => Promise<void>;
    onDeleteComment?: (id: string) => Promise<void>;
    onEditComment?: (id: string, comment: string) => Promise<void>;
    className?: string;
}

export function TaskComments({
    taskId,
    comments,
    onAddComment,
    onDeleteComment,
    onEditComment,
    className = '',
}: TaskCommentsProps) {
    const { user } = useAuth();
    const [newComment, setNewComment] = useState('');
    const [replyTo, setReplyTo] = useState<TaskComment | null>(null);
    const [editing, setEditing] = useState<TaskComment | null>(null);
    const [editingText, setEditingText] = useState('');
    const [loading, setLoading] = useState(false);
    const [mentionQuery, setMentionQuery] = useState('');
    const [mentionOpen, setMentionOpen] = useState(false);
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const mentionRef = useRef<HTMLDivElement>(null);

    // Auto-resize textarea
    useEffect(() => {
        if (textareaRef.current) {
            textareaRef.current.style.height = 'auto';
            textareaRef.current.style.height = textareaRef.current.scrollHeight + 'px';
        }
    }, [newComment]);

    // Handle mention detection
    const handleCommentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const value = e.target.value;
        setNewComment(value);

        const atIndex = value.lastIndexOf('@');
        if (atIndex !== -1 && value.length - atIndex > 1) {
            const query = value.slice(atIndex + 1);
            setMentionQuery(query);
            setMentionOpen(true);
        } else {
            setMentionOpen(false);
        }
    };

    const handleSend = async () => {
        if (!newComment.trim()) return;
        setLoading(true);
        try {
            await onAddComment(newComment.trim(), replyTo?.id);
            setNewComment('');
            setReplyTo(null);
        } finally {
            setLoading(false);
        }
    };

    const handleEdit = async () => {
        if (!editing || !editingText.trim()) return;
        setLoading(true);
        try {
            if (onEditComment) {
                await onEditComment(editing.id, editingText.trim());
            }
            setEditing(null);
            setEditingText('');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (commentId: string) => {
        if (!onDeleteComment) return;
        if (!confirm('Delete this comment?')) return;
        try {
            await onDeleteComment(commentId);
        } catch (err) {
            console.warn('Failed to delete comment:', err);
        }
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now.getTime() - date.getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (minutes < 1) return 'Just now';
        if (minutes < 60) return `${minutes}m ago`;
        if (hours < 24) return `${hours}h ago`;
        if (days < 7) return `${days}d ago`;
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    // Flatten comments with replies
    const renderComment = (comment: TaskComment, depth = 0) => {
        const replies = comments.filter((c) => c.parentId === comment.id);
        const isOwn = user && comment.userId === user.id;

        return (
            <div key={comment.id} className={`group ${depth > 0 ? 'ml-8 border-l-2 border-border/60 pl-4' : ''}`}>
                <div className={`flex items-start gap-2.5 py-2 ${depth > 0 ? 'pt-1' : ''}`}>
                    <Avatar name={comment.userId || 'User'} size={28} />
                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[12px]">
                            <span className="font-semibold">{comment.userId || 'User'}</span>
                            <span className="text-muted-foreground">{formatDate(comment.createdAt)}</span>
                            {comment.deletedAt && <Badge tone="muted">Deleted</Badge>}
                        </div>

                        {editing?.id === comment.id ? (
                            <div className="mt-1 flex flex-col gap-2">
                                <textarea
                                    value={editingText}
                                    onChange={(e) => setEditingText(e.target.value)}
                                    className="min-h-[60px] w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] focus:border-primary focus:outline-none resize-none"
                                />
                                <div className="flex items-center gap-2">
                                    <Btn variant="primary" size="sm" onClick={handleEdit} disabled={loading}>
                                        Save
                                    </Btn>
                                    <Btn variant="ghost" size="sm" onClick={() => { setEditing(null); setEditingText(''); }}>
                                        Cancel
                                    </Btn>
                                </div>
                            </div>
                        ) : (
                            <p className={`mt-0.5 text-[13px] leading-relaxed ${comment.deletedAt ? 'italic text-muted-foreground' : ''}`}>
                                {comment.deletedAt ? 'Comment deleted' : comment.comment}
                            </p>
                        )}

                        {!comment.deletedAt && !editing && (
                            <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                    onClick={() => setReplyTo(comment)}
                                    className="flex items-center gap-1 hover:text-foreground"
                                >
                                    <Reply className="h-3 w-3" /> Reply
                                </button>
                                {isOwn && onEditComment && (
                                    <button
                                        onClick={() => { setEditing(comment); setEditingText(comment.comment); }}
                                        className="flex items-center gap-1 hover:text-foreground"
                                    >
                                        <Edit className="h-3 w-3" /> Edit
                                    </button>
                                )}
                                {isOwn && onDeleteComment && (
                                    <button
                                        onClick={() => handleDelete(comment.id)}
                                        className="flex items-center gap-1 hover:text-destructive"
                                    >
                                        <Trash2 className="h-3 w-3" /> Delete
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>

                {/* Replies */}
                {replies.map((reply) => renderComment(reply, depth + 1))}
            </div>
        );
    };

    const topLevelComments = comments.filter((c) => !c.parentId);

    return (
        <div className={`flex flex-col ${className}`}>
            {/* Comment list */}
            <div className="flex-1 overflow-y-auto space-y-1">
                {topLevelComments.length === 0 ? (
                    <div className="py-6 text-center text-[13px] text-muted-foreground">
                        No comments yet. Be the first!
                    </div>
                ) : (
                    topLevelComments.map((c) => renderComment(c))
                )}
            </div>

            {/* Reply indicator */}
            {replyTo && (
                <div className="mb-2 flex items-center justify-between rounded-md border-l-2 border-primary bg-surface px-3 py-1.5 text-[12px]">
                    <span className="text-muted-foreground">
                        Replying to <span className="font-semibold">{replyTo.userId || 'User'}</span>
                    </span>
                    <button onClick={() => setReplyTo(null)} className="text-muted-foreground hover:text-foreground">
                        <X className="h-3.5 w-3.5" />
                    </button>
                </div>
            )}

            {/* Comment input */}
            <div className="mt-2 rounded-md border border-border bg-surface focus-within:border-primary">
                <div className="flex items-start gap-2 p-2">
                    <Avatar name={user?.name || 'You'} size={24} />
                    <div className="flex-1">
                        <textarea
                            ref={textareaRef}
                            value={newComment}
                            onChange={handleCommentChange}
                            placeholder="Write a comment... @mention someone"
                            rows={1}
                            className="w-full resize-none bg-transparent text-[13px] placeholder:text-muted-foreground focus:outline-none"
                        />
                        {mentionOpen && (
                            <div ref={mentionRef} className="mt-1 rounded-md border border-border bg-popover p-1 shadow-md">
                                <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground px-2 py-1">
                                    People
                                </div>
                                <button className="flex w-full items-center gap-2 rounded px-2 py-1 text-[12px] hover:bg-surface">
                                    <Avatar name="Priya Sharma" size={20} /> Priya Sharma
                                </button>
                                <button className="flex w-full items-center gap-2 rounded px-2 py-1 text-[12px] hover:bg-surface">
                                    <Avatar name="Rohan Mehta" size={20} /> Rohan Mehta
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="flex items-center gap-1">
                        <Btn variant="ghost" size="sm" className="text-muted-foreground">
                            <Paperclip className="h-3.5 w-3.5" />
                        </Btn>
                        <Btn variant="ghost" size="sm" className="text-muted-foreground">
                            <AtSign className="h-3.5 w-3.5" />
                        </Btn>
                        <Btn
                            variant="primary"
                            size="sm"
                            onClick={handleSend}
                            disabled={!newComment.trim() || loading}
                        >
                            <Send className="h-3.5 w-3.5" />
                        </Btn>
                    </div>
                </div>
            </div>
        </div>
    );
}