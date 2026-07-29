// src/components/calendar/EventDialog.tsx
import { useState, useEffect, useRef } from 'react';
import { X, Calendar, Clock, MapPin, Briefcase, Users, FileText, Bell, Repeat } from 'lucide-react';
import { Btn } from '@/components/page';
import type { CalendarEvent, CreateEventInput } from '@/hooks/useCalendar';
import { useDB } from '@/lib/db';

interface EventDialogProps {
    open: boolean;
    onClose: () => void;
    event: CalendarEvent | null;
    onSave: (data: CreateEventInput) => Promise<void>;
    onDelete?: (id: string) => Promise<void>;
    initialDate?: Date;
    className?: string;
}

export function EventDialog({
    open,
    onClose,
    event,
    onSave,
    onDelete,
    initialDate,
    className = '',
}: EventDialogProps) {
    const { sqlite } = useDB();
    const [title, setTitle] = useState('');
    const [startDate, setStartDate] = useState('');
    const [startTime, setStartTime] = useState('');
    const [endDate, setEndDate] = useState('');
    const [endTime, setEndTime] = useState('');
    const [allDay, setAllDay] = useState(false);
    const [location, setLocation] = useState('');
    const [matterId, setMatterId] = useState('');
    const [clientId, setClientId] = useState('');
    const [taskId, setTaskId] = useState('');
    const [owner, setOwner] = useState('');
    const [status, setStatus] = useState<'scheduled' | 'confirmed' | 'completed' | 'cancelled'>('scheduled');
    const [notes, setNotes] = useState('');
    const [reminder, setReminder] = useState('');
    const [repeatRule, setRepeatRule] = useState('');
    const [color, setColor] = useState('#2563eb');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [matters, setMatters] = useState<Array<{ id: string; title: string }>>([]);
    const [clients, setClients] = useState<Array<{ id: string; name: string }>>([]);

    const dialogRef = useRef<HTMLDivElement>(null);

    // Load matters and clients for selects
    useEffect(() => {
        if (!sqlite) return;
        try {
            const cases = sqlite.findAllCases();
            setMatters(cases.map((c) => ({ id: c.id, title: c.title })));

            const clientsData = sqlite.findAllClients();
            setClients(clientsData.map((c) => ({ id: c.id, name: c.name })));
        } catch (err) {
            console.warn('Failed to load matters/clients:', err);
        }
    }, [sqlite]);

    // Reset form when event changes
    useEffect(() => {
        if (event) {
            setTitle(event.title);
            const start = new Date(event.start);
            const end = new Date(event.end);
            setStartDate(start.toISOString().split('T')[0]);
            setStartTime(start.toTimeString().slice(0, 5));
            setEndDate(end.toISOString().split('T')[0]);
            setEndTime(end.toTimeString().slice(0, 5));
            setAllDay(event.allDay || false);
            setLocation(event.location || '');
            setMatterId(event.matterId || '');
            setClientId(event.clientId || '');
            setTaskId(event.taskId || '');
            setOwner(event.owner || '');
            setStatus(event.status as any || 'scheduled');
            setNotes(event.notes || '');
            setReminder(event.reminder || '');
            setRepeatRule(event.repeatRule || '');
            setColor(event.color || '#2563eb');
        } else {
            // Default values for new event
            const now = initialDate || new Date();
            const start = new Date(now);
            const end = new Date(now);
            end.setHours(end.getHours() + 1);

            setTitle('');
            setStartDate(start.toISOString().split('T')[0]);
            setStartTime(start.toTimeString().slice(0, 5));
            setEndDate(end.toISOString().split('T')[0]);
            setEndTime(end.toTimeString().slice(0, 5));
            setAllDay(false);
            setLocation('');
            setMatterId('');
            setClientId('');
            setTaskId('');
            setOwner('');
            setStatus('scheduled');
            setNotes('');
            setReminder('');
            setRepeatRule('');
            setColor('#2563eb');
        }
        setError(null);
    }, [event, initialDate]);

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
            if (!title.trim()) {
                throw new Error('Title is required');
            }

            const start = new Date(`${startDate}T${startTime || '00:00'}`);
            const end = new Date(`${endDate}T${endTime || '00:00'}`);

            if (isNaN(start.getTime())) {
                throw new Error('Invalid start date/time');
            }

            if (isNaN(end.getTime())) {
                throw new Error('Invalid end date/time');
            }

            if (start >= end) {
                throw new Error('End time must be after start time');
            }

            const data: CreateEventInput = {
                title: title.trim(),
                start: start.toISOString(),
                end: end.toISOString(),
                allDay,
                location: location.trim() || undefined,
                matterId: matterId || undefined,
                clientId: clientId || undefined,
                taskId: taskId || undefined,
                owner: owner || undefined,
                status,
                notes: notes.trim() || undefined,
                reminder: reminder || undefined,
                repeatRule: repeatRule || undefined,
                color,
            };

            await onSave(data);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save event');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!event || !onDelete) return;
        if (!confirm(`Delete event "${event.title}"?`)) return;

        setLoading(true);
        try {
            await onDelete(event.id);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete event');
        } finally {
            setLoading(false);
        }
    };

    if (!open) return null;

    const isEditing = !!event;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                ref={dialogRef}
                className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-background shadow-2xl ${className}`}
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex items-center justify-between border-b border-border px-6 py-4">
                    <h2 className="text-[16px] font-semibold">
                        {isEditing ? 'Edit Event' : 'Create Event'}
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

                    <div>
                        <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                            Title <span className="text-destructive">*</span>
                        </label>
                        <input
                            type="text"
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Event title"
                            className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            required
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Calendar className="mr-1.5 inline h-3.5 w-3.5" />
                                Start date
                            </label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Clock className="mr-1.5 inline h-3.5 w-3.5" />
                                Start time
                            </label>
                            <input
                                type="time"
                                value={startTime}
                                onChange={(e) => setStartTime(e.target.value)}
                                disabled={allDay}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Calendar className="mr-1.5 inline h-3.5 w-3.5" />
                                End date
                            </label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Clock className="mr-1.5 inline h-3.5 w-3.5" />
                                End time
                            </label>
                            <input
                                type="time"
                                value={endTime}
                                onChange={(e) => setEndTime(e.target.value)}
                                disabled={allDay}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none disabled:opacity-50"
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <label className="flex items-center gap-2 text-[13px]">
                            <input
                                type="checkbox"
                                checked={allDay}
                                onChange={(e) => setAllDay(e.target.checked)}
                                className="h-4 w-4 accent-primary"
                            />
                            All day
                        </label>
                    </div>

                    <div>
                        <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                            <MapPin className="mr-1.5 inline h-3.5 w-3.5" />
                            Location
                        </label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder="e.g. Bombay HC Court 14, Zoom link, etc."
                            className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Briefcase className="mr-1.5 inline h-3.5 w-3.5" />
                                Matter
                            </label>
                            <select
                                value={matterId}
                                onChange={(e) => setMatterId(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            >
                                <option value="">None</option>
                                {matters.map((m) => (
                                    <option key={m.id} value={m.id}>{m.title}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Users className="mr-1.5 inline h-3.5 w-3.5" />
                                Client
                            </label>
                            <select
                                value={clientId}
                                onChange={(e) => setClientId(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            >
                                <option value="">None</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                            <Bell className="mr-1.5 inline h-3.5 w-3.5" />
                            Reminder
                        </label>
                        <input
                            type="datetime-local"
                            value={reminder}
                            onChange={(e) => setReminder(e.target.value)}
                            className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                            <Repeat className="mr-1.5 inline h-3.5 w-3.5" />
                            Repeat rule
                        </label>
                        <input
                            type="text"
                            value={repeatRule}
                            onChange={(e) => setRepeatRule(e.target.value)}
                            placeholder="e.g. FREQ=WEEKLY;INTERVAL=1;BYDAY=MO,WE,FR"
                            className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                            <FileText className="mr-1.5 inline h-3.5 w-3.5" />
                            Notes
                        </label>
                        <textarea
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Additional details..."
                            rows={3}
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] focus:border-primary focus:outline-none resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">Status</label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as any)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            >
                                <option value="scheduled">Scheduled</option>
                                <option value="confirmed">Confirmed</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">Color</label>
                            <input
                                type="color"
                                value={color}
                                onChange={(e) => setColor(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background p-1 focus:border-primary focus:outline-none"
                            />
                        </div>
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