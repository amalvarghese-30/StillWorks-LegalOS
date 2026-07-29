// src/components/hearings/HearingDialog.tsx
import { useState, useEffect, useRef } from 'react';
import { X, Calendar, Clock, MapPin, Gavel, User, Users, Video, Link2 } from 'lucide-react';
import { Btn, Badge } from '@/components/page';
import { useDB } from '@/lib/db';
import type { Hearing, Case, Client } from '@/lib/db/types';
import type { CreateHearingInput, HearingStatus, HearingType } from '@/hooks/useHearings';

interface HearingDialogProps {
    open: boolean;
    onClose: () => void;
    hearing: Hearing | null;
    onSave: (data: CreateHearingInput) => Promise<void>;
    onUpdate?: (data: any) => Promise<void>;
    onDelete?: (id: string) => Promise<void>;
    initialDate?: Date;
    defaultCaseId?: string;
    defaultClientId?: string;
    className?: string;
}

const STATUSES: HearingStatus[] = [
    'scheduled', 'confirmed', 'adjourned', 'in_progress',
    'completed', 'judgment_reserved', 'disposed', 'cancelled'
];

const HEARING_TYPES: HearingType[] = ['oral', 'written', 'virtual', 'hybrid'];

export function HearingDialog({
    open,
    onClose,
    hearing,
    onSave,
    onUpdate,
    onDelete,
    initialDate,
    defaultCaseId,
    defaultClientId,
    className = '',
}: HearingDialogProps) {
    const { sqlite } = useDB();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [cases, setCases] = useState<Case[]>([]);
    const [clients, setClients] = useState<Client[]>([]);

    // Form state
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [caseId, setCaseId] = useState(defaultCaseId || '');
    const [clientId, setClientId] = useState(defaultClientId || '');
    const [court, setCourt] = useState('');
    const [bench, setBench] = useState('');
    const [judge, setJudge] = useState('');
    const [courtHall, setCourtHall] = useState('');
    const [roomNumber, setRoomNumber] = useState('');
    const [virtualUrl, setVirtualUrl] = useState('');
    const [hearingType, setHearingType] = useState<HearingType>('oral');
    const [status, setStatus] = useState<HearingStatus>('scheduled');
    const [scheduledAt, setScheduledAt] = useState('');
    const [endAt, setEndAt] = useState('');
    const [notes, setNotes] = useState('');
    const [result, setResult] = useState('');
    const [outcome, setOutcome] = useState('');
    const [nextHearingDate, setNextHearingDate] = useState('');

    const dialogRef = useRef<HTMLDivElement>(null);

    // Load cases and clients
    useEffect(() => {
        if (!sqlite) return;
        try {
            setCases(sqlite.findAllCases());
            setClients(sqlite.findAllClients());
        } catch (err) {
            console.warn('Failed to load cases/clients:', err);
        }
    }, [sqlite]);

    // Reset form when hearing changes
    useEffect(() => {
        if (hearing) {
            setTitle(hearing.title);
            setDescription(hearing.description || '');
            setCaseId(hearing.caseId);
            setClientId(hearing.clientId);
            setCourt(hearing.court);
            setBench(hearing.bench || '');
            setJudge(hearing.judge || '');
            setCourtHall(hearing.courtHall || '');
            setRoomNumber(hearing.roomNumber || '');
            setVirtualUrl(hearing.virtualUrl || '');
            setHearingType(hearing.hearingType as HearingType || 'oral');
            setStatus(hearing.status as HearingStatus || 'scheduled');
            setScheduledAt(hearing.scheduledAt);
            setEndAt(hearing.endAt);
            setNotes(hearing.notes || '');
            setResult(hearing.result || '');
            setOutcome(hearing.outcome || '');
            setNextHearingDate(hearing.nextHearingDate || '');
        } else {
            const now = initialDate || new Date();
            const end = new Date(now);
            end.setHours(end.getHours() + 1);

            setTitle('');
            setDescription('');
            setCaseId(defaultCaseId || '');
            setClientId(defaultClientId || '');
            setCourt('');
            setBench('');
            setJudge('');
            setCourtHall('');
            setRoomNumber('');
            setVirtualUrl('');
            setHearingType('oral');
            setStatus('scheduled');
            setScheduledAt(now.toISOString());
            setEndAt(end.toISOString());
            setNotes('');
            setResult('');
            setOutcome('');
            setNextHearingDate('');
        }
        setError(null);
    }, [hearing, initialDate, defaultCaseId, defaultClientId]);

    // Handle click outside
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (dialogRef.current && !dialogRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [open, onClose]);

    // Handle ESC key
    useEffect(() => {
        const handleEsc = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };

        if (open) {
            document.addEventListener('keydown', handleEsc);
            return () => document.removeEventListener('keydown', handleEsc);
        }
    }, [open, onClose]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (!title.trim()) throw new Error('Title is required');
            if (!caseId) throw new Error('Case is required');
            if (!clientId) throw new Error('Client is required');
            if (!court.trim()) throw new Error('Court is required');
            if (!scheduledAt) throw new Error('Scheduled date is required');
            if (!endAt) throw new Error('End time is required');

            const start = new Date(scheduledAt);
            const end = new Date(endAt);
            if (start >= end) throw new Error('End time must be after start time');

            const data: CreateHearingInput = {
                caseId,
                clientId,
                title: title.trim(),
                description: description.trim() || undefined,
                court: court.trim(),
                bench: bench.trim() || undefined,
                judge: judge.trim() || undefined,
                courtHall: courtHall.trim() || undefined,
                roomNumber: roomNumber.trim() || undefined,
                virtualUrl: virtualUrl.trim() || undefined,
                hearingType,
                scheduledAt: start.toISOString(),
                endAt: end.toISOString(),
            };

            if (hearing && onUpdate) {
                await onUpdate({ ...data, id: hearing.id, status, result, outcome, notes, nextHearingDate });
            } else {
                await onSave(data);
            }
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save hearing');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!hearing || !onDelete) return;
        if (!confirm(`Delete hearing "${hearing.title}"?`)) return;

        setLoading(true);
        try {
            await onDelete(hearing.id);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete hearing');
        } finally {
            setLoading(false);
        }
    };

    if (!open) return null;

    const isEditing = !!hearing;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                ref={dialogRef}
                className={`w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-background shadow-2xl ${className}`}
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex items-center justify-between border-b border-border px-6 py-4">
                    <h2 className="text-[16px] font-semibold">
                        {isEditing ? 'Edit Hearing' : 'Create Hearing'}
                    </h2>
                    <button
                        onClick={onClose}
                        className="rounded p-1 text-muted-foreground hover:bg-surface hover:text-foreground"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </header>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="rounded-md bg-destructive/10 p-3 text-[13px] text-destructive">
                            {error}
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                        <div className="col-span-2">
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Title <span className="text-destructive">*</span>
                            </label>
                            <input
                                type="text"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                placeholder="e.g. Motion hearing, Final arguments"
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                required
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Description
                            </label>
                            <textarea
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                                placeholder="Additional details about the hearing..."
                                rows={2}
                                className="w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] focus:border-primary focus:outline-none resize-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Case <span className="text-destructive">*</span>
                            </label>
                            <select
                                value={caseId}
                                onChange={(e) => setCaseId(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                required
                            >
                                <option value="">Select case...</option>
                                {cases.map((c) => (
                                    <option key={c.id} value={c.id}>{c.title} ({c.id})</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Client <span className="text-destructive">*</span>
                            </label>
                            <select
                                value={clientId}
                                onChange={(e) => setClientId(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                required
                            >
                                <option value="">Select client...</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Court <span className="text-destructive">*</span>
                            </label>
                            <input
                                type="text"
                                value={court}
                                onChange={(e) => setCourt(e.target.value)}
                                placeholder="e.g. Bombay HC, Sessions Court"
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Judge
                            </label>
                            <input
                                type="text"
                                value={judge}
                                onChange={(e) => setJudge(e.target.value)}
                                placeholder="e.g. Justice Mehta"
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Bench
                            </label>
                            <input
                                type="text"
                                value={bench}
                                onChange={(e) => setBench(e.target.value)}
                                placeholder="e.g. Division Bench, Single Bench"
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Court Hall
                            </label>
                            <input
                                type="text"
                                value={courtHall}
                                onChange={(e) => setCourtHall(e.target.value)}
                                placeholder="e.g. Court 14"
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Room Number
                            </label>
                            <input
                                type="text"
                                value={roomNumber}
                                onChange={(e) => setRoomNumber(e.target.value)}
                                placeholder="e.g. 4B-12"
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            />
                        </div>

                        <div className="col-span-2">
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Virtual Hearing URL
                            </label>
                            <div className="flex items-center gap-2">
                                <Video className="h-4 w-4 text-muted-foreground" />
                                <input
                                    type="url"
                                    value={virtualUrl}
                                    onChange={(e) => setVirtualUrl(e.target.value)}
                                    placeholder="https://zoom.us/j/... or https://meet.google.com/..."
                                    className="flex-1 h-9 rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Hearing Type
                            </label>
                            <select
                                value={hearingType}
                                onChange={(e) => setHearingType(e.target.value as HearingType)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            >
                                {HEARING_TYPES.map((t) => (
                                    <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
                                ))}
                            </select>
                        </div>

                        {isEditing && (
                            <div>
                                <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                    Status
                                </label>
                                <select
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as HearingStatus)}
                                    className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                >
                                    {STATUSES.map((s) => (
                                        <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>
                                    ))}
                                </select>
                            </div>
                        )}

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                Date <span className="text-destructive">*</span>
                            </label>
                            <input
                                type="datetime-local"
                                value={scheduledAt}
                                onChange={(e) => setScheduledAt(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                required
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                End Time <span className="text-destructive">*</span>
                            </label>
                            <input
                                type="datetime-local"
                                value={endAt}
                                onChange={(e) => setEndAt(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                required
                            />
                        </div>

                        {isEditing && (
                            <>
                                <div>
                                    <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                        Result
                                    </label>
                                    <input
                                        type="text"
                                        value={result}
                                        onChange={(e) => setResult(e.target.value)}
                                        placeholder="e.g. Adjourned, Disposed, etc."
                                        className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                        Outcome
                                    </label>
                                    <input
                                        type="text"
                                        value={outcome}
                                        onChange={(e) => setOutcome(e.target.value)}
                                        placeholder="e.g. Settled, Dismissed, etc."
                                        className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                        Next Hearing Date
                                    </label>
                                    <input
                                        type="datetime-local"
                                        value={nextHearingDate}
                                        onChange={(e) => setNextHearingDate(e.target.value)}
                                        className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                    />
                                </div>

                                <div className="col-span-2">
                                    <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                        Notes
                                    </label>
                                    <textarea
                                        value={notes}
                                        onChange={(e) => setNotes(e.target.value)}
                                        placeholder="Internal notes about the hearing..."
                                        rows={3}
                                        className="w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] focus:border-primary focus:outline-none resize-none"
                                    />
                                </div>
                            </>
                        )}
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-border pt-4">
                        <div>
                            {isEditing && onDelete && (
                                <Btn
                                    type="button"
                                    variant="destructive"
                                    onClick={handleDelete}
                                    disabled={loading}
                                >
                                    Delete
                                </Btn>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <Btn type="button" variant="outline" onClick={onClose} disabled={loading}>
                                Cancel
                            </Btn>
                            <Btn type="submit" variant="primary" disabled={loading}>
                                {loading ? 'Saving...' : isEditing ? 'Update' : 'Create'}
                            </Btn>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}