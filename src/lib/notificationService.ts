// src/lib/notificationService.ts
import type { Hearing, User } from '@/lib/db/types';
import { pushToast } from '@/components/enterprise';

export type NotificationType =
    | 'hearing_created'
    | 'hearing_updated'
    | 'hearing_status_changed'
    | 'hearing_reminder'
    | 'hearing_adjourned'
    | 'hearing_outcome'
    | 'hearing_assigned';

export interface Notification {
    id: string;
    type: NotificationType;
    recipient: string;
    sender: string;
    title: string;
    message: string;
    data?: Record<string, any>;
    isRead: boolean;
    createdAt: string;
}

/**
 * Send a notification to a user
 */
export async function sendNotification(
    recipient: string,
    sender: string,
    type: NotificationType,
    title: string,
    message: string,
    data?: Record<string, any>
): Promise<void> {
    // In production, this would send to a real notification service
    // For now, we'll use the toast system
    const toastTone = type === 'hearing_reminder' ? 'warning' :
        type === 'hearing_status_changed' ? 'info' :
            type === 'hearing_adjourned' ? 'warning' :
                type === 'hearing_outcome' ? 'success' : 'info';

    pushToast({
        tone: toastTone,
        title,
        description: message,
    });

    // Also log to console for debugging
    console.log(`[Notification] ${type}: ${title}`, { recipient, sender, data });
}

/**
 * Send notifications for hearing creation
 */
export async function notifyHearingCreated(
    hearing: Hearing,
    createdBy: string,
    recipients: string[]
): Promise<void> {
    const title = `New Hearing: ${hearing.title}`;
    const message = `A new hearing has been scheduled for ${new Date(hearing.scheduledAt).toLocaleDateString()} at ${new Date(hearing.scheduledAt).toLocaleTimeString()}`;

    for (const recipient of recipients) {
        await sendNotification(
            recipient,
            createdBy,
            'hearing_created',
            title,
            message,
            { hearingId: hearing.id }
        );
    }
}

/**
 * Send notifications for hearing status change
 */
export async function notifyHearingStatusChange(
    hearing: Hearing,
    oldStatus: string,
    newStatus: string,
    updatedBy: string,
    recipients: string[]
): Promise<void> {
    const title = `Hearing Status Updated: ${hearing.title}`;
    const message = `Status changed from ${oldStatus} to ${newStatus}`;

    for (const recipient of recipients) {
        await sendNotification(
            recipient,
            updatedBy,
            'hearing_status_changed',
            title,
            message,
            { hearingId: hearing.id, oldStatus, newStatus }
        );
    }
}

/**
 * Send notifications for hearing adjournment
 */
export async function notifyHearingAdjourned(
    hearing: Hearing,
    reason: string,
    updatedBy: string,
    recipients: string[]
): Promise<void> {
    const title = `Hearing Adjourned: ${hearing.title}`;
    const message = `The hearing has been adjourned${reason ? `: ${reason}` : ''}`;

    for (const recipient of recipients) {
        await sendNotification(
            recipient,
            updatedBy,
            'hearing_adjourned',
            title,
            message,
            { hearingId: hearing.id, reason }
        );
    }
}

/**
 * Send notifications for hearing outcome
 */
export async function notifyHearingOutcome(
    hearing: Hearing,
    outcome: string,
    result: string,
    updatedBy: string,
    recipients: string[]
): Promise<void> {
    const title = `Hearing Outcome: ${hearing.title}`;
    const message = `Outcome: ${outcome}${result ? `, Result: ${result}` : ''}`;

    for (const recipient of recipients) {
        await sendNotification(
            recipient,
            updatedBy,
            'hearing_outcome',
            title,
            message,
            { hearingId: hearing.id, outcome, result }
        );
    }
}

/**
 * Send reminder notifications for upcoming hearings
 */
export async function sendHearingReminders(hearings: Hearing[]): Promise<void> {
    const now = new Date();

    for (const hearing of hearings) {
        const scheduledAt = new Date(hearing.scheduledAt);
        const hoursUntil = (scheduledAt.getTime() - now.getTime()) / (1000 * 60 * 60);

        // Send reminder 24 hours before
        if (hoursUntil <= 24 && hoursUntil > 23) {
            const title = `Hearing Reminder: ${hearing.title}`;
            const message = `You have a hearing tomorrow at ${scheduledAt.toLocaleTimeString()}`;

            // Get recipients (assigned lawyer, team members)
            const recipients = await getHearingRecipients(hearing);

            for (const recipient of recipients) {
                await sendNotification(
                    recipient,
                    'system',
                    'hearing_reminder',
                    title,
                    message,
                    { hearingId: hearing.id }
                );
            }
        }

        // Send reminder 1 hour before
        if (hoursUntil <= 1 && hoursUntil > 0.5) {
            const title = `Hearing Starting Soon: ${hearing.title}`;
            const message = `Your hearing starts in ${Math.round(hoursUntil * 60)} minutes`;

            const recipients = await getHearingRecipients(hearing);

            for (const recipient of recipients) {
                await sendNotification(
                    recipient,
                    'system',
                    'hearing_reminder',
                    title,
                    message,
                    { hearingId: hearing.id }
                );
            }
        }
    }
}

/**
 * Get recipients for a hearing
 */
async function getHearingRecipients(hearing: Hearing): Promise<string[]> {
    // In production, this would query the database for:
    // - Assigned lawyer
    // - Case team members
    // - Client contacts
    // - Other stakeholders

    // For now, return a mock list
    return ['system', 'user-1', 'user-2'];
}