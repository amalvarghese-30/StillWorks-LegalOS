// src/components/calendar/DayGrid.tsx
import { useMemo } from 'react';
import { CalendarEventCard } from './CalendarEventCard';
import type { CalendarEvent } from '@/hooks/useCalendar';

interface DayGridProps {
    currentDate: Date;
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
    onSlotClick: (date: Date) => void;
    onEventDrop?: (eventId: string, newStart: Date) => void;
    onEventResize?: (eventId: string, newEnd: Date) => void;
    className?: string;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function DayGrid({
    currentDate,
    events,
    onEventClick,
    onSlotClick,
    onEventDrop,
    onEventResize,
    className = '',
}: DayGridProps) {
    // Get today's date
    const today = useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return now;
    }, []);

    // Check if the current date is today
    const isToday = useMemo(() => {
        return currentDate.getFullYear() === today.getFullYear() &&
            currentDate.getMonth() === today.getMonth() &&
            currentDate.getDate() === today.getDate();
    }, [currentDate, today]);

    // Get events for this day
    const dayEvents = useMemo(() => {
        return events.filter((e) => {
            const eventDate = new Date(e.start);
            return eventDate.getFullYear() === currentDate.getFullYear() &&
                eventDate.getMonth() === currentDate.getMonth() &&
                eventDate.getDate() === currentDate.getDate();
        });
    }, [events, currentDate]);

    // Get events for a specific hour
    const getEventsForHour = (hour: number) => {
        return dayEvents.filter((e) => {
            const eventHour = new Date(e.start).getHours();
            return eventHour === hour;
        });
    };

    // Handle drop on a time slot
    const handleSlotDrop = (hour: number) => {
        const targetDate = new Date(currentDate);
        targetDate.setHours(hour, 0, 0, 0);
        onSlotClick(targetDate);
    };

    return (
        <div className={`flex flex-col h-full ${className}`}>
            {/* Header */}
            <div className="flex items-center justify-between border-b border-border bg-surface-2/40 p-3">
                <div className="flex items-center gap-3">
                    <span className="text-[18px] font-semibold">
                        {currentDate.toLocaleDateString('en-US', { weekday: 'long' })}
                    </span>
                    <span className="text-[16px] text-muted-foreground">
                        {currentDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
                    </span>
                    {isToday && (
                        <span className="rounded-md bg-primary/15 px-2 py-0.5 text-[11px] font-semibold text-primary">
                            Today
                        </span>
                    )}
                </div>
                <span className="text-[12px] text-muted-foreground">
                    {dayEvents.length} event{dayEvents.length !== 1 ? 's' : ''}
                </span>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto">
                {HOURS.map((hour) => {
                    const hourEvents = getEventsForHour(hour);
                    return (
                        <div
                            key={hour}
                            className={`flex min-h-[52px] border-b border-border/60 hover:bg-surface-2/20 cursor-pointer transition-colors ${isToday && new Date().getHours() === hour ? 'bg-primary/5' : ''
                                }`}
                            onClick={() => handleSlotDrop(hour)}
                            onDragOver={(e) => {
                                e.preventDefault();
                                e.currentTarget.classList.add('bg-primary/10');
                            }}
                            onDragLeave={(e) => {
                                e.currentTarget.classList.remove('bg-primary/10');
                            }}
                            onDrop={(e) => {
                                e.preventDefault();
                                e.currentTarget.classList.remove('bg-primary/10');
                                const eventId = e.dataTransfer.getData('text/plain');
                                if (eventId && onEventDrop) {
                                    const targetDate = new Date(currentDate);
                                    targetDate.setHours(hour, 0, 0, 0);
                                    onEventDrop(eventId, targetDate);
                                }
                            }}
                        >
                            {/* Time label */}
                            <div className="flex w-16 shrink-0 items-center justify-end pr-3 text-[11px] font-mono text-muted-foreground">
                                {hour.toString().padStart(2, '0')}:00
                            </div>

                            {/* Events */}
                            <div className="flex-1 p-0.5">
                                {hourEvents.map((event) => (
                                    <CalendarEventCard
                                        key={event.id}
                                        event={event}
                                        compact={hourEvents.length > 1}
                                        onClick={() => onEventClick(event)}
                                        onDragStart={() => { }}
                                    />
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}