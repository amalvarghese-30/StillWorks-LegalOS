// src/components/hearings/HearingCard.tsx
import { Link } from 'react-router-dom';
import { Calendar, Clock, MapPin, Gavel, User, Users, Video, ChevronRight } from 'lucide-react';
import { Avatar, Badge, Btn } from '@/components/page';
import type { Hearing } from '@/lib/db/types';

interface HearingCardProps {
    hearing: Hearing;
    onStatusChange?: (id: string, status: string) => void;
    onClick?: (hearing: Hearing) => void;
    compact?: boolean;
    className?: string;
}

const STATUS_TONES: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'neutral'> = {
    scheduled: 'info',
    confirmed: 'success',
    adjourned: 'warning',
    in_progress: 'primary',
    completed: 'neutral',
    judgment_reserved: 'warning',
    disposed: 'success',
    cancelled: 'danger',
};

const STATUS_LABELS: Record<string, string> = {
    scheduled: 'Scheduled',
    confirmed: 'Confirmed',
    adjourned: 'Adjourned',
    in_progress: 'In Progress',
    completed: 'Completed',
    judgment_reserved: 'Judgment Reserved',
    disposed: 'Disposed',
    cancelled: 'Cancelled',
};

export function HearingCard({ hearing, compact, onClick, className = '' }: HearingCardProps) {
    const scheduledAt = new Date(hearing.scheduledAt);
    const endAt = new Date(hearing.endAt);
    const isToday = scheduledAt.toDateString() === new Date().toDateString();
    const isPast = scheduledAt < new Date();

    const statusTone = STATUS_TONES[hearing.status] || 'info';
    const statusLabel = STATUS_LABELS[hearing.status] || hearing.status;

    if (compact) {
        return (
            <div
                className={`flex cursor-pointer items-center gap-2 rounded-md border-l-2 bg-surface px-2 py-1.5 text-[12px] hover:bg-surface-2 ${className}`}
                style={{ borderLeftColor: statusTone === 'danger' ? '#dc2626' : '#2563eb' }}
                onClick={() => onClick?.(hearing)}
            >
                <Badge tone={statusTone}>{statusLabel}</Badge>
                <span className="truncate flex-1">{hearing.title}</span>
                <span className="font-mono text-[10.5px] text-muted-foreground">
                    {scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
                {isToday && <Badge tone="success">Today</Badge>}
            </div>
        );
    }

    return (
        <div
            className={`rounded-lg border border-border bg-surface p-4 shadow-sm hover:shadow-md transition-shadow cursor-pointer ${className}`}
            onClick={() => onClick?.(hearing)}
        >
            <div className="flex items-start justify-between gap-4">
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <Badge tone={statusTone}>{statusLabel}</Badge>
                        {isToday && <Badge tone="success">Today</Badge>}
                        {isPast && hearing.status === 'scheduled' && <Badge tone="warning">Overdue</Badge>}
                    </div>
                    <h3 className="mt-1 text-[15px] font-semibold truncate">{hearing.title}</h3>
                    <p className="text-[12.5px] text-muted-foreground line-clamp-2">{hearing.description}</p>
                </div>
                <Btn variant="ghost" size="sm">
                    <ChevronRight className="h-4 w-4" />
                </Btn>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-2 text-[12.5px] text-muted-foreground">
                <div className="flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5" />
                    <span>{scheduledAt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    <span>
                        {scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} -
                        {endAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                </div>
                <div className="flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5" />
                    <span className="truncate">{hearing.court}</span>
                </div>
                {hearing.judge && (
                    <div className="flex items-center gap-1.5">
                        <Gavel className="h-3.5 w-3.5" />
                        <span className="truncate">Judge: {hearing.judge}</span>
                    </div>
                )}
                {hearing.virtualUrl && (
                    <div className="flex items-center gap-1.5 col-span-2">
                        <Video className="h-3.5 w-3.5 text-primary" />
                        <a href={hearing.virtualUrl} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                            Join virtual hearing
                        </a>
                    </div>
                )}
            </div>

            {hearing.nextHearingDate && (
                <div className="mt-2 text-[12px] text-warning">
                    Next hearing: {new Date(hearing.nextHearingDate).toLocaleDateString()}
                </div>
            )}
        </div>
    );
}