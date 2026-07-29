// src/components/calendar/WeekGrid.tsx
import { useMemo } from 'react';
import { CalendarEventCard } from './CalendarEventCard';
import type { CalendarEvent } from '@/hooks/useCalendar';

interface WeekGridProps {
    currentDate: Date;
    events: CalendarEvent[];
    onEventClick: (event: CalendarEvent) => void;
    onSlotClick: (date: Date) => void;
    onEventDrop?: (eventId: string, newStart: Date) => void;
    onEventResize?: (eventId: string, newEnd: Date) => void;
    className?: string;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);

export function WeekGrid({
    currentDate,
    events,
    onEventClick,
    onSlotClick,
    onEventDrop,
    onEventResize,
    className = '',
}: WeekGridProps) {
    // Calculate the start of the week (Monday)
    const weekStart = useMemo(() => {
        const date = new Date(currentDate);
        const day = date.getDay();
        const diff = date.getDate() - day + (day === 0 ? -6 : 1);
        date.setDate(diff);
        date.setHours(0, 0, 0, 0);
        return date;
    }, [currentDate]);

    // Generate week days
    const days = useMemo(() => {
        return Array.from({ length: 7 }, (_, i) => {
            const date = new Date(weekStart);
            date.setDate(date.getDate() + i);
            return date;
        });
    }, [weekStart]);

    // Get today's date
    const today = useMemo(() => {
        const now = new Date();
        now.setHours(0, 0, 0, 0);
        return now;
    }, []);

    // Check if a day is today
    const isToday = (date: Date) => {
        return date.getFullYear() === today.getFullYear() &&
            date.getMonth() === today.getMonth() &&
            date.getDate() === today.getDate();
    };

    // Get events for a specific day
    const getEventsForDay = (date: Date) => {
        return events.filter((e) => {
            const eventDate = new Date(e.start);
            return eventDate.getFullYear() === date.getFullYear() &&
                eventDate.getMonth() === date.getMonth() &&
                eventDate.getDate() === date.getDate();
        });
    };

    // Handle drop on a time slot
    const handleSlotDrop = (date: Date, hour: number) => {
        const targetDate = new Date(date);
        targetDate.setHours(hour, 0, 0, 0);
        onSlotClick(targetDate);
    };

    return (
        <div className={`flex flex-col h-full ${className}`}>
            {/* Header - Days */}
            <div className="grid grid-cols-8 border-b border-border bg-surface-2/40">
                <div className="p-2 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    Time
                </div>
                {days.map((date, i) => (
                    <div
                        key={i}
                        className={`p-2 text-center ${isToday(date) ? 'bg-primary/10' : ''}`}
                    >
                        <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                            {date.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                        <div className={`text-[16px] font-semibold ${isToday(date) ? 'text-primary' : 'text-foreground'}`}>
                            {date.getDate()}
                        </div>
                    </div>
                ))}
            </div>

            {/* Body - Time slots */}
            <div className="flex-1 overflow-y-auto">
                {HOURS.map((hour) => (
                    <div key={hour} className="grid grid-cols-8 border-b border-border/60 min-h-[52px]">
                        {/* Time label */}
                        <div className="flex items-center justify-end pr-3 text-[11px] font-mono text-muted-foreground">
                            {hour.toString().padStart(2, '0')}:00
                        </div>

                        {/* Day slots */}
                        {days.map((date, dayIndex) => {
                            const dayEvents = getEventsForDay(date);
                            const hourEvents = dayEvents.filter((e) => {
                                const eventHour = new Date(e.start).getHours();
                                return eventHour === hour;
                            });

                            return (
                                <div
                                    key={dayIndex}
                                    className={`relative min-h-[52px] border-l border-border/60 p-0.5 hover:bg-surface-2/40 cursor-pointer transition-colors ${isToday(date) ? 'bg-primary/5' : ''
                                        }`}
                                    onClick={() => handleSlotDrop(date, hour)}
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
                                            const targetDate = new Date(date);
                                            targetDate.setHours(hour, 0, 0, 0);
                                            onEventDrop(eventId, targetDate);
                                        }
                                    }}
                                >
                                    {hourEvents.map((event) => (
                                        <CalendarEventCard
                                            key={event.id}
                                            event={event}
                                            compact
                                            onClick={() => onEventClick(event)}
                                            onDragStart={() => { }}
                                        />
                                    ))}
                                </div>
                            );
                        })}
                    </div>
                ))}
            </div>
        </div>
    );
}