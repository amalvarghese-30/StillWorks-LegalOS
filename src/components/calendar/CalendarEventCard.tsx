// src/components/calendar/CalendarEventCard.tsx
import { useState } from 'react';
import { Clock, MapPin, Users, Briefcase, Calendar as CalendarIcon, MoreHorizontal } from 'lucide-react';
import { Avatar, Badge, Btn } from '@/components/page';
import type { CalendarEvent } from '@/lib/db/types';

interface CalendarEventCardProps {
    event: CalendarEvent;
    compact?: boolean;
    onClick?: (event: CalendarEvent) => void;
    onDragStart?: (event: CalendarEvent) => void;
    onDragEnd?: () => void;
    className?: string;
}

export function CalendarEventCard({
    event,
    compact = false,
    onClick,
    onDragStart,
    onDragEnd,
    className = '',
}: CalendarEventCardProps) {
    const [isDragging, setIsDragging] = useState(false);

    const start = new Date(event.start);
    const end = new Date(event.end);
    const duration = (end.getTime() - start.getTime()) / (1000 * 60 * 60); // hours

    const statusColors: Record<string, string> = {
        scheduled: 'bg-surface-2 text-muted-foreground',
        confirmed: 'bg-success/10 text-success',
        completed: 'bg-muted text-muted-foreground',
        cancelled: 'bg-destructive/10 text-destructive line-through',
    };

    const handleDragStart = (e: React.DragEvent) => {
        setIsDragging(true);
        e.dataTransfer.setData('text/plain', event.id);
        if (onDragStart) onDragStart(event);
    };

    const handleDragEnd = () => {
        setIsDragging(false);
        if (onDragEnd) onDragEnd();
    };

    if (compact) {
        return (
            <div
                className={`flex cursor-pointer items-center gap-2 rounded-md border-l-2 bg-surface px-2 py-1.5 text-[12px] hover:bg-surface-2 ${className}`}
                style={{ borderLeftColor: event.color || '#2563eb' }}
                onClick={() => onClick?.(event)}
                draggable
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}
            >
                <div
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: event.color || '#2563eb' }}
                />
                <span className="truncate flex-1">{event.title}</span>
                <span className="font-mono text-[10.5px] text-muted-foreground">
                    {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
            </div>
        );
    }

    return (
        <div
            className={`cursor-pointer rounded-lg border border-border bg-surface p-3 shadow-sm transition-all hover:shadow-md hover:border-primary/30 ${isDragging ? 'opacity-50' : ''} ${className}`}
            onClick={() => onClick?.(event)}
            draggable
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
        >
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <div
                            className="h-3 w-3 shrink-0 rounded-full"
                            style={{ backgroundColor: event.color || '#2563eb' }}
                        />
                        <span className="truncate text-[14px] font-semibold">{event.title}</span>
                    </div>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground">
                        <span className="flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {event.allDay ? (
                                'All day'
                            ) : (
                                <>
                                    {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    {' - '}
                                    {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                    <span className="font-mono text-[10.5px]">
                                        ({duration.toFixed(1)}h)
                                    </span>
                                </>
                            )}
                        </span>
                        {event.location && (
                            <span className="flex items-center gap-1">
                                <MapPin className="h-3.5 w-3.5" />
                                {event.location}
                            </span>
                        )}
                    </div>
                </div>
                <Badge tone={event.status as any}>{event.status}</Badge>
            </div>

            {event.matterId && (
                <div className="mt-2 flex items-center gap-2 text-[11.5px] text-muted-foreground">
                    <Briefcase className="h-3.5 w-3.5" />
                    <span>Matter: {event.matterId}</span>
                </div>
            )}

            {event.notes && (
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground line-clamp-2">
                    {event.notes}
                </p>
            )}

            <div className="mt-2 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    {event.owner && (
                        <Avatar name={event.owner} size={20} />
                    )}
                    {event.taskId && (
                        <Badge tone="info">Linked to task</Badge>
                    )}
                </div>
                <Btn variant="ghost" size="sm" className="opacity-0 hover:opacity-100 group-hover:opacity-100">
                    <MoreHorizontal className="h-3.5 w-3.5" />
                </Btn>
            </div>
        </div>
    );
}