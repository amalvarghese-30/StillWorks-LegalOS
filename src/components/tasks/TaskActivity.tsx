// src/components/tasks/TaskActivity.tsx
import { useState } from 'react';
import { Clock, User, Edit2, CheckCircle, Archive, Flag, Calendar, Briefcase } from 'lucide-react';
import { Avatar } from '@/components/page';
import type { TaskActivity } from '@/lib/db/types';

interface TaskActivityProps {
    activities: TaskActivity[];
    className?: string;
    limit?: number;
}

const ACTION_ICONS: Record<string, any> = {
    created: { icon: Clock, tone: 'text-muted-foreground' },
    updated: { icon: Edit2, tone: 'text-info' },
    completed: { icon: CheckCircle, tone: 'text-success' },
    deleted: { icon: Archive, tone: 'text-destructive' },
    assigned: { icon: User, tone: 'text-primary' },
    commented: { icon: Edit2, tone: 'text-info' },
};

const ACTION_LABELS: Record<string, string> = {
    created: 'created this task',
    updated: 'updated this task',
    completed: 'completed this task',
    deleted: 'deleted this task',
    assigned: 'assigned this task',
    commented: 'commented',
};

export function TaskActivity({ activities, className = '', limit = 20 }: TaskActivityProps) {
    const [expanded, setExpanded] = useState(false);
    const displayActivities = expanded ? activities : activities.slice(0, limit);

    if (activities.length === 0) {
        return (
            <div className={`text-center py-6 text-[13px] text-muted-foreground ${className}`}>
                No activity recorded yet.
            </div>
        );
    }

    return (
        <div className={className}>
            <div className="space-y-3">
                {displayActivities.map((activity, index) => {
                    const config = ACTION_ICONS[activity.action] || { icon: Clock, tone: 'text-muted-foreground' };
                    const Icon = config.icon;
                    const label = ACTION_LABELS[activity.action] || activity.action;

                    // Parse old/new values for display
                    let changeDescription = '';
                    if (activity.oldValue && activity.newValue) {
                        try {
                            const old = JSON.parse(activity.oldValue);
                            const newVal = JSON.parse(activity.newValue);
                            const field = Object.keys(newVal)[0];
                            if (field) {
                                changeDescription = `${field}: ${old[field]} → ${newVal[field]}`;
                            }
                        } catch {
                            changeDescription = 'Updated';
                        }
                    } else if (activity.newValue && activity.action === 'created') {
                        try {
                            const data = JSON.parse(activity.newValue);
                            changeDescription = `"${data.title}"`;
                        } catch {
                            changeDescription = '';
                        }
                    }

                    const date = new Date(activity.createdAt);
                    const timeAgo = formatTimeAgo(date);

                    return (
                        <div key={activity.id || index} className="flex items-start gap-3">
                            <div className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-surface-2 ${config.tone}`}>
                                <Icon className="h-3.5 w-3.5" />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="text-[12.5px] leading-relaxed">
                                    <span className="font-semibold">{activity.userId || 'System'}</span>
                                    {' '}
                                    <span className="text-muted-foreground">{label}</span>
                                    {changeDescription && (
                                        <span className="text-muted-foreground"> {changeDescription}</span>
                                    )}
                                </div>
                                <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted-foreground">
                                    <Clock className="h-3 w-3" />
                                    <span>{timeAgo}</span>
                                    <span className="opacity-40">·</span>
                                    <span className="font-mono">{date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {activities.length > limit && !expanded && (
                <button
                    onClick={() => setExpanded(true)}
                    className="mt-3 text-[12px] font-medium text-primary hover:underline"
                >
                    View all {activities.length} activities
                </button>
            )}

            {expanded && activities.length > limit && (
                <button
                    onClick={() => setExpanded(false)}
                    className="mt-3 text-[12px] font-medium text-muted-foreground hover:text-foreground"
                >
                    Show less
                </button>
            )}
        </div>
    );
}

function formatTimeAgo(date: Date): string {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    if (days < 365) return `${Math.floor(days / 30)}mo ago`;
    return `${Math.floor(days / 365)}y ago`;
}