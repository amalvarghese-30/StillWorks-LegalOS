// src/hooks/useHearings.ts
import { useState, useCallback, useEffect } from 'react';
import { useDB } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { useRole } from '@/lib/rbac';
import { pushToast } from '@/components/enterprise';
import type { Hearing, HearingOrder, HearingAttendance } from '@/lib/db/types';
import { generateId } from '@/lib/utils';

export type HearingStatus =
    | 'scheduled'
    | 'confirmed'
    | 'adjourned'
    | 'in_progress'
    | 'completed'
    | 'judgment_reserved'
    | 'disposed'
    | 'cancelled';

export type HearingType = 'oral' | 'written' | 'virtual' | 'hybrid';

export type HearingRole = 'lawyer' | 'associate' | 'client' | 'witness' | 'support' | 'other';
export type AttendanceStatus = 'present' | 'absent' | 'proxy' | 'virtual';

export interface CreateHearingInput {
    caseId: string;
    clientId: string;
    title: string;
    description?: string;
    court: string;
    bench?: string;
    judge?: string;
    courtHall?: string;
    roomNumber?: string;
    virtualUrl?: string;
    hearingType: HearingType;
    scheduledAt: string;
    endAt: string;
}

export interface UpdateHearingInput extends Partial<CreateHearingInput> {
    id: string;
    status?: HearingStatus;
    result?: string;
    outcome?: string;
    nextHearingDate?: string;
    notes?: string;
}

export function useHearings() {
    const { sqlite } = useDB();
    const { user } = useAuth();
    const { can } = useRole();
    const [hearings, setHearings] = useState<Hearing[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [filter, setFilter] = useState<{
        status?: HearingStatus | 'all';
        caseId?: string;
        dateRange?: { from: string; to: string };
        search?: string;
    }>({ status: 'all' });

    const loadHearings = useCallback(async () => {
        if (!sqlite) {
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const dbHearings = sqlite.findAllHearings();
            setHearings(dbHearings);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load hearings');
        } finally {
            setLoading(false);
        }
    }, [sqlite]);

    useEffect(() => {
        loadHearings();
    }, [loadHearings]);

    const getFilteredHearings = useCallback(() => {
        let result = hearings;

        if (filter.status && filter.status !== 'all') {
            result = result.filter((h) => h.status === filter.status);
        }

        if (filter.caseId) {
            result = result.filter((h) => h.caseId === filter.caseId);
        }

        if (filter.dateRange) {
            result = result.filter((h) => {
                return h.scheduledAt >= filter.dateRange!.from &&
                    h.scheduledAt <= filter.dateRange!.to;
            });
        }

        if (filter.search) {
            const q = filter.search.toLowerCase();
            result = result.filter((h) =>
                h.title.toLowerCase().includes(q) ||
                h.court.toLowerCase().includes(q) ||
                h.judge?.toLowerCase().includes(q) ||
                h.description?.toLowerCase().includes(q)
            );
        }

        return result;
    }, [hearings, filter]);

    const createHearing = useCallback(async (input: CreateHearingInput): Promise<Hearing> => {
        if (!can('hearing.create')) {
            throw new Error('Permission denied: hearing.create');
        }

        if (!sqlite) throw new Error('Database not available');
        if (!user) throw new Error('User not authenticated');

        const now = new Date().toISOString();
        const hearing: Hearing = {
            id: `H-${Date.now()}`,
            ...input,
            status: 'scheduled',
            result: '',
            outcome: '',
            nextHearingDate: '',
            notes: '',
            createdBy: user.id,
            updatedBy: user.id,
            createdAt: now,
            updatedAt: now,
            deletedAt: null,
            deletedBy: null,
        };

        try {
            sqlite.createHearing(hearing);
            setHearings((prev) => [...prev, hearing]);

            // Create calendar event
            await createCalendarEvent(hearing);

            // Send notifications
            await notifyHearingCreated(hearing);

            // Audit log
            sqlite.logAudit('Hearing', hearing.id, 'CREATE', { title: hearing.title }, user.id);

            pushToast({ tone: 'success', title: 'Hearing created', description: hearing.title });
            return hearing;
        } catch (err) {
            pushToast({ tone: 'error', title: 'Failed to create hearing', description: err instanceof Error ? err.message : 'Unknown error' });
            throw err;
        }
    }, [sqlite, user, can]);

    const updateHearing = useCallback(async (input: UpdateHearingInput): Promise<Hearing> => {
        if (!can('hearing.edit')) {
            throw new Error('Permission denied: hearing.edit');
        }

        if (!sqlite) throw new Error('Database not available');
        if (!user) throw new Error('User not authenticated');

        const existing = hearings.find((h) => h.id === input.id);
        if (!existing) throw new Error('Hearing not found');

        const now = new Date().toISOString();
        const updates: Partial<Hearing> = {
            updatedAt: now,
            updatedBy: user.id,
        };

        const fields: (keyof CreateHearingInput | 'status' | 'result' | 'outcome' | 'notes')[] = [
            'title', 'description', 'court', 'bench', 'judge', 'courtHall',
            'roomNumber', 'virtualUrl', 'hearingType', 'scheduledAt', 'endAt',
            'status', 'result', 'outcome', 'nextHearingDate', 'notes'
        ];

        let statusChanged = false;
        for (const field of fields) {
            if (input[field] !== undefined && input[field] !== existing[field as keyof Hearing]) {
                updates[field as keyof Hearing] = input[field] as any;
                if (field === 'status') statusChanged = true;
            }
        }

        try {
            sqlite.updateHearing(input.id, updates);

            // Update calendar event
            await updateCalendarEvent({ ...existing, ...updates });

            // Send notifications for status change
            if (statusChanged && updates.status) {
                await notifyHearingStatusChange(existing, updates.status as HearingStatus, user);
            }

            // Audit log
            sqlite.logAudit('Hearing', input.id, 'UPDATE', { updates }, user.id);

            // Update local state
            setHearings((prev) =>
                prev.map((h) => h.id === input.id ? { ...h, ...updates } : h)
            );

            pushToast({ tone: 'success', title: 'Hearing updated', description: input.title });
            return { ...existing, ...updates } as Hearing;
        } catch (err) {
            pushToast({ tone: 'error', title: 'Failed to update hearing', description: err instanceof Error ? err.message : 'Unknown error' });
            throw err;
        }
    }, [sqlite, user, can, hearings]);

    const deleteHearing = useCallback(async (id: string): Promise<void> => {
        if (!can('hearing.delete')) {
            throw new Error('Permission denied: hearing.delete');
        }

        if (!sqlite) throw new Error('Database not available');
        if (!user) throw new Error('User not authenticated');

        const hearing = hearings.find((h) => h.id === id);
        if (!hearing) throw new Error('Hearing not found');

        try {
            sqlite.deleteHearing(id);

            // Delete calendar event
            await deleteCalendarEvent(id);

            // Audit log
            sqlite.logAudit('Hearing', id, 'DELETE', { title: hearing.title }, user.id);

            setHearings((prev) => prev.filter((h) => h.id !== id));

            pushToast({
                tone: 'success',
                title: 'Hearing deleted',
                description: hearing.title,
                undo: () => {
                    // Restore
                    sqlite.createHearing(hearing);
                    setHearings((prev) => [...prev, hearing]);
                    pushToast({ tone: 'info', title: 'Hearing restored', description: hearing.title });
                },
            });
        } catch (err) {
            pushToast({ tone: 'error', title: 'Failed to delete hearing', description: err instanceof Error ? err.message : 'Unknown error' });
            throw err;
        }
    }, [sqlite, user, can, hearings]);

    const addOrder = useCallback(async (
        hearingId: string,
        documentId: string,
        orderType: HearingOrder['orderType'],
        summary?: string
    ): Promise<HearingOrder> => {
        if (!can('hearing.uploadOrder')) {
            throw new Error('Permission denied: hearing.uploadOrder');
        }

        if (!sqlite) throw new Error('Database not available');
        if (!user) throw new Error('User not authenticated');

        const order: HearingOrder = {
            id: `HO-${Date.now()}`,
            hearingId,
            documentId,
            uploadedBy: user.id,
            orderType,
            summary: summary || '',
            uploadedAt: new Date().toISOString(),
        };

        sqlite.createHearingOrder(order);

        // Audit log
        sqlite.logAudit('HearingOrder', order.id, 'CREATE', { hearingId, orderType }, user.id);

        pushToast({ tone: 'success', title: 'Order uploaded', description: `${orderType} added` });
        return order;
    }, [sqlite, user, can]);

    const getOrders = useCallback((hearingId: string): HearingOrder[] => {
        if (!sqlite) return [];
        return sqlite.findHearingOrders(hearingId);
    }, [sqlite]);

    const getAttendance = useCallback((hearingId: string): HearingAttendance[] => {
        if (!sqlite) return [];
        return sqlite.findHearingAttendance(hearingId);
    }, [sqlite]);

    const markAttendance = useCallback(async (
        hearingId: string,
        userId: string,
        role: HearingRole,
        status: AttendanceStatus,
        notes?: string
    ): Promise<HearingAttendance> => {
        if (!can('hearing.edit')) {
            throw new Error('Permission denied: hearing.edit');
        }

        if (!sqlite) throw new Error('Database not available');
        if (!user) throw new Error('User not authenticated');

        const attendance: HearingAttendance = {
            id: `HA-${Date.now()}`,
            hearingId,
            userId,
            role,
            status,
            checkInAt: status === 'present' || status === 'virtual' ? new Date().toISOString() : null,
            checkOutAt: null,
            notes: notes || '',
        };

        sqlite.createHearingAttendance(attendance);

        pushToast({ tone: 'success', title: 'Attendance marked', description: `${role} is ${status}` });
        return attendance;
    }, [sqlite, user, can]);

    const completeHearing = useCallback(async (
        id: string,
        outcome: string,
        result: string,
        nextHearingDate?: string
    ): Promise<Hearing> => {
        if (!can('hearing.complete')) {
            throw new Error('Permission denied: hearing.complete');
        }

        return await updateHearing({
            id,
            status: 'completed',
            outcome,
            result,
            nextHearingDate: nextHearingDate || '',
        });
    }, [updateHearing, can]);

    const adjournHearing = useCallback(async (
        id: string,
        nextHearingDate: string,
        reason?: string
    ): Promise<Hearing> => {
        if (!can('hearing.edit')) {
            throw new Error('Permission denied: hearing.edit');
        }

        return await updateHearing({
            id,
            status: 'adjourned',
            nextHearingDate,
            notes: reason ? `Adjourned: ${reason}` : 'Adjourned',
        });
    }, [updateHearing, can]);

    // Calendar integration helpers
    const createCalendarEvent = useCallback(async (hearing: Hearing) => {
        // This will be implemented when we integrate with the calendar module
        console.log('Creating calendar event for hearing:', hearing.id);
    }, []);

    const updateCalendarEvent = useCallback(async (hearing: Partial<Hearing> & { id: string }) => {
        console.log('Updating calendar event for hearing:', hearing.id);
    }, []);

    const deleteCalendarEvent = useCallback(async (hearingId: string) => {
        console.log('Deleting calendar event for hearing:', hearingId);
    }, []);

    // Notification helpers
    const notifyHearingCreated = useCallback(async (hearing: Hearing) => {
        console.log('Notifying about hearing creation:', hearing.id);
    }, []);

    const notifyHearingStatusChange = useCallback(async (
        hearing: Hearing,
        newStatus: HearingStatus,
        actor: { id: string; name?: string }
    ) => {
        console.log('Notifying about status change:', hearing.id, newStatus);
    }, []);

    return {
        hearings,
        filteredHearings: getFilteredHearings(),
        loading,
        error,
        filter,
        setFilter,
        createHearing,
        updateHearing,
        deleteHearing,
        completeHearing,
        adjournHearing,
        addOrder,
        getOrders,
        getAttendance,
        markAttendance,
        refresh: loadHearings,
    };
}

export default useHearings;