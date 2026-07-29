// src/lib/calendarService.ts
import type { Hearing } from '@/lib/db/types';
import type { CreateEventInput } from '@/hooks/useCalendar';
import { useCalendar } from '@/hooks/useCalendar';

/**
 * Convert a hearing to a calendar event
 */
export function hearingToCalendarEvent(hearing: Hearing): CreateEventInput {
    const statusMap: Record<string, 'scheduled' | 'confirmed' | 'completed' | 'cancelled'> = {
        scheduled: 'scheduled',
        confirmed: 'confirmed',
        adjourned: 'scheduled',
        in_progress: 'confirmed',
        completed: 'completed',
        judgment_reserved: 'scheduled',
        disposed: 'completed',
        cancelled: 'cancelled',
    };

    const colorMap: Record<string, string> = {
        scheduled: '#2563eb',
        confirmed: '#16a34a',
        adjourned: '#d97706',
        in_progress: '#8b5cf6',
        completed: '#6b7280',
        judgment_reserved: '#d97706',
        disposed: '#16a34a',
        cancelled: '#dc2626',
    };

    return {
        title: `[Hearing] ${hearing.title}`,
        start: hearing.scheduledAt,
        end: hearing.endAt,
        allDay: false,
        location: hearing.court + (hearing.roomNumber ? `, Room ${hearing.roomNumber}` : ''),
        matterId: hearing.caseId,
        clientId: hearing.clientId,
        status: statusMap[hearing.status] || 'scheduled',
        notes: hearing.description + (hearing.notes ? `\n\n${hearing.notes}` : '') +
            (hearing.judge ? `\n\nJudge: ${hearing.judge}` : '') +
            (hearing.virtualUrl ? `\n\nVirtual: ${hearing.virtualUrl}` : ''),
        color: colorMap[hearing.status] || '#2563eb',
    };
}

/**
 * Sync a hearing to the calendar
 */
export async function syncHearingToCalendar(
    hearing: Hearing,
    action: 'create' | 'update' | 'delete'
): Promise<void> {
    const { createEvent, updateEvent, deleteEvent } = useCalendar();

    try {
        switch (action) {
            case 'create': {
                const eventData = hearingToCalendarEvent(hearing);
                await createEvent(eventData);
                break;
            }
            case 'update': {
                // Find existing event by hearing id or create new one
                const eventData = hearingToCalendarEvent(hearing);
                // If we had a way to track the calendar event ID, we would use it here
                // For now, we'll try to find an event with the same title and matter
                // In a production system, you'd store the calendarEventId on the hearing
                await updateEvent({ ...eventData, id: hearing.id + '-calendar' });
                break;
            }
            case 'delete': {
                // Delete the associated calendar event
                await deleteEvent(hearing.id + '-calendar');
                break;
            }
        }
    } catch (error) {
        console.warn('Failed to sync hearing to calendar:', error);
        // Don't throw - we don't want to fail the hearing operation if calendar sync fails
    }
}

/**
 * Get calendar events for a hearing
 */
export function getHearingCalendarEvents(hearing: Hearing): CreateEventInput[] {
    return [hearingToCalendarEvent(hearing)];
}

/**
 * Generate hearing reminders
 */
export function generateHearingReminders(hearing: Hearing): Array<{
    type: 'day_before' | 'hour_before' | 'custom';
    time: Date;
    message: string;
}> {
    const reminders = [];
    const scheduledAt = new Date(hearing.scheduledAt);

    // 1 day before
    const dayBefore = new Date(scheduledAt);
    dayBefore.setDate(dayBefore.getDate() - 1);
    reminders.push({
        type: 'day_before',
        time: dayBefore,
        message: `Reminder: Hearing "${hearing.title}" is tomorrow at ${scheduledAt.toLocaleTimeString()}`,
    });

    // 1 hour before
    const hourBefore = new Date(scheduledAt);
    hourBefore.setHours(hourBefore.getHours() - 1);
    reminders.push({
        type: 'hour_before',
        time: hourBefore,
        message: `Reminder: Hearing "${hearing.title}" starts in 1 hour`,
    });

    // 30 minutes before
    const halfHourBefore = new Date(scheduledAt);
    halfHourBefore.setMinutes(halfHourBefore.getMinutes() - 30);
    reminders.push({
        type: 'custom',
        time: halfHourBefore,
        message: `Reminder: Hearing "${hearing.title}" starts in 30 minutes`,
    });

    return reminders;
}