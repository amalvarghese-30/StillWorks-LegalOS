// src/hooks/useCalendar.ts
import { useState, useCallback, useEffect, useMemo } from 'react';
import { useDB } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { useRole } from '@/lib/rbac';
import { pushToast } from '@/components/enterprise';
import type { CalendarEvent } from '@/lib/db/types';

export type CalendarView = 'day' | 'week' | 'month' | 'agenda';

export interface CreateEventInput {
    title: string;
    start: string; // ISO datetime
    end: string; // ISO datetime
    allDay?: boolean;
    location?: string;
    matterId?: string;
    clientId?: string;
    taskId?: string;
    owner?: string;
    status?: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
    notes?: string;
    reminder?: string; // ISO datetime
    repeatRule?: string; // RRULE or custom JSON
    color?: string;
}

export interface UpdateEventInput extends Partial<CreateEventInput> {
    id: string;
}

// Context for CalendarProvider
import { createContext, useContext, type ReactNode } from 'react';

type CalendarContextValue = ReturnType<typeof useCalendar> | null;

const CalendarContext = createContext<CalendarContextValue>(null);

export function CalendarProvider({ children }: { children: ReactNode }) {
    const calendarHook = useCalendar();
    return <CalendarContext.Provider value={ calendarHook }> { children } </CalendarContext.Provider>;
}

export function useCalendarContext() {
    const context = useContext(CalendarContext);
    if (!context) {
        throw new Error('useCalendarContext must be used within a CalendarProvider');
    }
    return context;
}

// Original useCalendar hook
export function useCalendar() {
    const { sqlite } = useDB();
    const { user } = useAuth();
    const { can } = useRole();
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [view, setView] = useState<CalendarView>('week');
    const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
    const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

    // Load events
    const loadEvents = useCallback(async () => {
        if (!sqlite) return;
        setLoading(true);
        setError(null);

        try {
            const dbEvents = sqlite.findAllCalendarEvents();
            setEvents(dbEvents);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load events');
        } finally {
            setLoading(false);
        }
    }, [sqlite]);

    // Initial load
    useEffect(() => {
        loadEvents();
    }, [loadEvents]);

    // Get events for the current view
    const getVisibleEvents = useCallback(() => {
        const start = new Date(currentDate);
        const end = new Date(currentDate);

        switch (view) {
            case 'day':
                // Show events for the current day
                start.setHours(0, 0, 0, 0);
                end.setHours(23, 59, 59, 999);
                break;
            case 'week':
                // Show events for the current week (starting Monday)
                const day = start.getDay();
                const diff = start.getDate() - day + (day === 0 ? -6 : 1); // Monday
                start.setDate(diff);
                start.setHours(0, 0, 0, 0);
                end.setDate(start.getDate() + 7);
                end.setHours(23, 59, 59, 999);
                break;
            case 'month':
                // Show events for the current month
                start.setDate(1);
                start.setHours(0, 0, 0, 0);
                end.setMonth(start.getMonth() + 1);
                end.setDate(0);
                end.setHours(23, 59, 59, 999);
                break;
            case 'agenda':
            default:
                // Show events for the next 30 days
                start.setHours(0, 0, 0, 0);
                end.setDate(start.getDate() + 30);
                end.setHours(23, 59, 59, 999);
                break;
        }

        return events.filter((e) => {
            const eventStart = new Date(e.start);
            const eventEnd = new Date(e.end);
            return eventStart >= start && eventStart <= end;
        });
    }, [events, currentDate, view]);

    // Create event
    const createEvent = useCallback(
        async (input: CreateEventInput): Promise<CalendarEvent> => {
            if (!can('calendar.create')) {
                throw new Error('Permission denied: calendar.create');
            }

            if (!sqlite) throw new Error('Database not available');
            if (!user) throw new Error('User not authenticated');

            // Validate time
            const start = new Date(input.start);
            const end = new Date(input.end);
            if (start >= end) {
                throw new Error('End time must be after start time');
            }

            // Check for conflicts
            const conflicting = events.filter((e) => {
                const eStart = new Date(e.start);
                const eEnd = new Date(e.end);
                return start < eEnd && end > eStart;
            });

            if (conflicting.length > 0) {
                const conflictMsg = conflicting
                    .map((e) => `${e.title} (${new Date(e.start).toLocaleTimeString()} - ${new Date(e.end).toLocaleTimeString()})`)
                    .join(', ');
                const confirmed = confirm(
                    `⚠️ Conflict detected with:\n${conflictMsg}\n\nDo you still want to create this event?`
                );
                if (!confirmed) {
                    throw new Error('Event cancelled due to conflict');
                }
            }

            const now = new Date().toISOString();
            const event: CalendarEvent = {
                id: `evt-${Date.now()}`,
                title: input.title,
                start: input.start,
                end: input.end,
                allDay: input.allDay || false,
                location: input.location || '',
                matterId: input.matterId || null,
                clientId: input.clientId || null,
                taskId: input.taskId || null,
                owner: input.owner || user.id,
                status: input.status || 'scheduled',
                notes: input.notes || '',
                reminder: input.reminder || null,
                repeatRule: input.repeatRule || null,
                color: input.color || '#2563eb',
                createdBy: user.id,
                updatedBy: user.id,
                createdAt: now,
                updatedAt: now,
            };

            try {
                sqlite.createCalendarEvent(event);

                // Update local state with optimistic update
                setEvents((prev) => [...prev, event]);

                pushToast({ tone: 'success', title: 'Event created', description: event.title });
                return event;
            } catch (err) {
                pushToast({ tone: 'error', title: 'Failed to create event', description: err instanceof Error ? err.message : 'Unknown error' });
                throw err;
            }
        },
        [sqlite, user, can, events]
    );

    // Update event
    const updateEvent = useCallback(
        async (input: UpdateEventInput): Promise<CalendarEvent> => {
            if (!can('calendar.edit')) {
                throw new Error('Permission denied: calendar.edit');
            }

            if (!sqlite) throw new Error('Database not available');
            if (!user) throw new Error('User not authenticated');

            const existing = events.find((e) => e.id === input.id);
            if (!existing) throw new Error('Event not found');

            const now = new Date().toISOString();
            const updates: Partial<CalendarEvent> = {
                updatedAt: now,
                updatedBy: user.id,
            };

            const fields: (keyof CreateEventInput)[] = [
                'title',
                'start',
                'end',
                'allDay',
                'location',
                'matterId',
                'clientId',
                'taskId',
                'owner',
                'status',
                'notes',
                'reminder',
                'repeatRule',
                'color',
            ];

            for (const field of fields) {
                if (input[field] !== undefined) {
                    updates[field as keyof CalendarEvent] = input[field] as any;
                }
            }

            try {
                sqlite.updateCalendarEvent(input.id, updates);

                // Update local state
                setEvents((prev) => prev.map((e) => (e.id === input.id ? { ...e, ...updates } : e)));

                pushToast({ tone: 'success', title: 'Event updated', description: input.title || existing.title });
                return { ...existing, ...updates } as CalendarEvent;
            } catch (err) {
                pushToast({ tone: 'error', title: 'Failed to update event', description: err instanceof Error ? err.message : 'Unknown error' });
                throw err;
            }
        },
        [sqlite, user, can, events]
    );

    // Delete event
    const deleteEvent = useCallback(
        async (id: string): Promise<void> => {
            if (!can('calendar.delete')) {
                throw new Error('Permission denied: calendar.delete');
            }

            if (!sqlite) throw new Error('Database not available');

            const event = events.find((e) => e.id === id);
            if (!event) throw new Error('Event not found');

            try {
                sqlite.deleteCalendarEvent(id);

                // Remove from local state
                setEvents((prev) => prev.filter((e) => e.id !== id));

                pushToast({
                    tone: 'success',
                    title: 'Event deleted',
                    description: event.title,
                    undo: () => {
                        // Restore event
                        sqlite.createCalendarEvent(event);
                        setEvents((prev) => [...prev, event]);
                        pushToast({ tone: 'info', title: 'Event restored', description: event.title });
                    },
                });
            } catch (err) {
                pushToast({ tone: 'error', title: 'Failed to delete event', description: err instanceof Error ? err.message : 'Unknown error' });
                throw err;
            }
        },
        [sqlite, can, events]
    );

    // Move event (drag and drop)
    const moveEvent = useCallback(
        async (id: string, newStart: Date, newEnd: Date): Promise<void> => {
            if (!can('calendar.edit')) {
                throw new Error('Permission denied: calendar.edit');
            }

            await updateEvent({
                id,
                start: newStart.toISOString(),
                end: newEnd.toISOString(),
            });
        },
        [updateEvent, can]
    );

    // Resize event
    const resizeEvent = useCallback(
        async (id: string, newEnd: Date): Promise<void> => {
            if (!can('calendar.edit')) {
                throw new Error('Permission denied: calendar.edit');
            }

            const event = events.find((e) => e.id === id);
            if (!event) throw new Error('Event not found');

            await updateEvent({
                id,
                end: newEnd.toISOString(),
            });
        },
        [events, updateEvent, can]
    );

    // Navigate to previous/next
    const navigate = useCallback(
        (direction: 'prev' | 'next') => {
            const newDate = new Date(currentDate);
            switch (view) {
                case 'day':
                    newDate.setDate(newDate.getDate() + (direction === 'prev' ? -1 : 1));
                    break;
                case 'week':
                    newDate.setDate(newDate.getDate() + (direction === 'prev' ? -7 : 7));
                    break;
                case 'month':
                    newDate.setMonth(newDate.getMonth() + (direction === 'prev' ? -1 : 1));
                    break;
                case 'agenda':
                    newDate.setDate(newDate.getDate() + (direction === 'prev' ? -30 : 30));
                    break;
            }
            setCurrentDate(newDate);
        },
        [currentDate, view]
    );

    // Go to today
    const goToToday = useCallback(() => {
        setCurrentDate(new Date());
    }, []);

    // Get event by ID
    const getEvent = useCallback(
        (id: string): CalendarEvent | undefined => {
            return events.find((e) => e.id === id);
        },
        [events]
    );

    // Refresh events
    const refresh = useCallback(async () => {
        await loadEvents();
    }, [loadEvents]);

    // Get events for a specific date range
    const getEventsForDateRange = useCallback(
        (start: Date, end: Date): CalendarEvent[] => {
            return events.filter((e) => {
                const eStart = new Date(e.start);
                return eStart >= start && eStart <= end;
            });
        },
        [events]
    );

    // Get events for a specific day
    const getEventsForDay = useCallback(
        (date: Date): CalendarEvent[] => {
            const start = new Date(date);
            start.setHours(0, 0, 0, 0);
            const end = new Date(date);
            end.setHours(23, 59, 59, 999);
            return getEventsForDateRange(start, end);
        },
        [getEventsForDateRange]
    );

    // Get events for a specific matter
    const getEventsForMatter = useCallback(
        (matterId: string): CalendarEvent[] => {
            return events.filter((e) => e.matterId === matterId);
        },
        [events]
    );

    const visibleEvents = getVisibleEvents();

    return {
        events,
        visibleEvents,
        loading,
        error,
        view,
        setView,
        currentDate,
        setCurrentDate,
        selectedEvent,
        setSelectedEvent,
        createEvent,
        updateEvent,
        deleteEvent,
        moveEvent,
        resizeEvent,
        navigate,
        goToToday,
        getEvent,
        getEventsForDay,
        getEventsForMatter,
        refresh,
    };
}

export default useCalendar;