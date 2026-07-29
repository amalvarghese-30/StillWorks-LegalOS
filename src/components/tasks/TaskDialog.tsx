// src/components/tasks/TaskDialog.tsx
import { useState, useEffect, useRef } from 'react';
import { X, User, Calendar, Flag, Briefcase, Clock, Link2 } from 'lucide-react';
import { Btn, Badge } from '@/components/page';
import { useDB } from '@/lib/db';
import type { TaskWithRelations, CreateTaskInput, UpdateTaskInput, TaskStatus, TaskPriority } from '@/hooks/useTasks';

interface TaskDialogProps {
    open: boolean;
    onClose: () => void;
    task: TaskWithRelations | null;
    onSave: (data: CreateTaskInput) => Promise<void>;
    onUpdate: (data: UpdateTaskInput) => Promise<void>;
    onDelete?: (id: string) => Promise<void>;
    className?: string;
}

const STATUSES: TaskStatus[] = ['backlog', 'todo', 'in_progress', 'blocked', 'review', 'completed', 'archived'];
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

export function TaskDialog({
    open,
    onClose,
    task,
    onSave,
    onUpdate,
    onDelete,
    className = '',
}: TaskDialogProps) {
    const { sqlite } = useDB();
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [status, setStatus] = useState<TaskStatus>('todo');
    const [priority, setPriority] = useState<TaskPriority>('medium');
    const [assignee, setAssignee] = useState('');
    const [dueDate, setDueDate] = useState('');
    const [matter, setMatter] = useState('');
    const [client, setClient] = useState('');
    const [estimatedHours, setEstimatedHours] = useState<number | null>(null);
    const [labels, setLabels] = useState<string[]>([]);
    const [newLabel, setNewLabel] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [employees, setEmployees] = useState<Array<{ id: string; name: string }>>([]);
    const [matters, setMatters] = useState<Array<{ id: string; title: string }>>([]);
    const [clients, setClients] = useState<Array<{ id: string; name: string }>>([]);

    const dialogRef = useRef<HTMLDivElement>(null);

    // Load employees, matters, and clients
    useEffect(() => {
        if (!sqlite) return;
        try {
            const employeesData = sqlite.findAllEmployees();
            setEmployees(employeesData.map((e) => ({ id: e.id, name: e.name })));

            const casesData = sqlite.findAllCases();
            setMatters(casesData.map((c) => ({ id: c.id, title: c.title })));

            const clientsData = sqlite.findAllClients();
            setClients(clientsData.map((c) => ({ id: c.id, name: c.name })));
        } catch (err) {
            console.warn('Failed to load data:', err);
        }
    }, [sqlite]);

    // Reset form when task changes
    useEffect(() => {
        if (task) {
            setTitle(task.title);
            setDescription(task.description || '');
            setStatus(task.status as TaskStatus || 'todo');
            setPriority(task.priority as TaskPriority || 'medium');
            setAssignee(task.assignee || '');
            setDueDate(task.dueDate || '');
            setMatter(task.matter || '');
            setClient(task.client || '');
            setEstimatedHours(task.estimatedHours || null);
            try {
                setLabels(task.labels ? JSON.parse(task.labels) : []);
            } catch {
                setLabels([]);
            }
        } else {
            setTitle('');
            setDescription('');
            setStatus('todo');
            setPriority('medium');
            setAssignee('');
            setDueDate('');
            setMatter('');
            setClient('');
            setEstimatedHours(null);
            setLabels([]);
        }
        setError(null);
    }, [task]);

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

    const handleAddLabel = () => {
        if (newLabel.trim() && !labels.includes(newLabel.trim())) {
            setLabels([...labels, newLabel.trim()]);
            setNewLabel('');
        }
    };

    const handleRemoveLabel = (label: string) => {
        setLabels(labels.filter((l) => l !== label));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            if (!title.trim()) {
                throw new Error('Title is required');
            }

            const data: CreateTaskInput = {
                title: title.trim(),
                description: description.trim() || undefined,
                status,
                priority,
                assignee: assignee || undefined,
                dueDate: dueDate || undefined,
                matter: matter || undefined,
                client: client || undefined,
                estimatedHours: estimatedHours || undefined,
                labels: labels.length > 0 ? labels : undefined,
            };

            if (task) {
                await onUpdate({ ...data, id: task.id });
            } else {
                await onSave(data);
            }
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to save task');
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!task || !onDelete) return;
        if (!confirm(`Delete task "${task.title}"?`)) return;

        setLoading(true);
        try {
            await onDelete(task.id);
            onClose();
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to delete task');
        } finally {
            setLoading(false);
        }
    };

    if (!open) return null;

    const isEditing = !!task;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div
                ref={dialogRef}
                className={`w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl border border-border bg-background shadow-2xl ${className}`}
                onClick={(e) => e.stopPropagation()}
            >
                <header className="flex items-center justify-between border-b border-border px-6 py-4">
                    <h2 className="text-[16px] font-semibold">
                        {isEditing ? 'Edit Task' : 'Create Task'}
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
                            placeholder="Task title"
                            className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe the task..."
                            rows={3}
                            className="w-full rounded-md border border-border bg-background px-3 py-2 text-[13px] focus:border-primary focus:outline-none resize-none"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Flag className="mr-1.5 inline h-3.5 w-3.5" />
                                Status
                            </label>
                            <select
                                value={status}
                                onChange={(e) => setStatus(e.target.value as TaskStatus)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            >
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Flag className="mr-1.5 inline h-3.5 w-3.5" />
                                Priority
                            </label>
                            <select
                                value={priority}
                                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            >
                                {PRIORITIES.map((p) => (
                                    <option key={p} value={p}>{p}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <User className="mr-1.5 inline h-3.5 w-3.5" />
                                Assignee
                            </label>
                            <select
                                value={assignee}
                                onChange={(e) => setAssignee(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            >
                                <option value="">Unassigned</option>
                                {employees.map((e) => (
                                    <option key={e.id} value={e.id}>{e.name}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Calendar className="mr-1.5 inline h-3.5 w-3.5" />
                                Due Date
                            </label>
                            <input
                                type="datetime-local"
                                value={dueDate}
                                onChange={(e) => setDueDate(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Briefcase className="mr-1.5 inline h-3.5 w-3.5" />
                                Matter
                            </label>
                            <select
                                value={matter}
                                onChange={(e) => setMatter(e.target.value)}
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
                                <User className="mr-1.5 inline h-3.5 w-3.5" />
                                Client
                            </label>
                            <select
                                value={client}
                                onChange={(e) => setClient(e.target.value)}
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            >
                                <option value="">None</option>
                                {clients.map((c) => (
                                    <option key={c.id} value={c.id}>{c.name}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Clock className="mr-1.5 inline h-3.5 w-3.5" />
                                Estimated Hours
                            </label>
                            <input
                                type="number"
                                min={0}
                                step={0.5}
                                value={estimatedHours ?? ''}
                                onChange={(e) => setEstimatedHours(e.target.value ? parseFloat(e.target.value) : null)}
                                placeholder="e.g. 2.5"
                                className="h-9 w-full rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">
                                <Link2 className="mr-1.5 inline h-3.5 w-3.5" />
                                Parent Task
                            </label>
                            <input
                                type="text"
                                placeholder="T-1234"
                                disabled
                                className="h-9 w-full rounded-md border border-border bg-surface/50 px-3 text-[13px] text-muted-foreground focus:border-primary focus:outline-none"
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1 block text-[12px] font-semibold text-muted-foreground">Labels</label>
                        <div className="flex gap-2">
                            <input
                                type="text"
                                value={newLabel}
                                onChange={(e) => setNewLabel(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddLabel();
                                    }
                                }}
                                placeholder="Add label..."
                                className="flex-1 h-9 rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                            />
                            <Btn type="button" variant="outline" onClick={handleAddLabel}>Add</Btn>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-1.5">
                            {labels.map((label) => (
                                <Badge
                                    key={label}
                                    tone="neutral"
                                    className="flex items-center gap-1"
                                >
                                    {label}
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveLabel(label)}
                                        className="text-muted-foreground hover:text-foreground"
                                    >
                                        ×
                                    </button>
                                </Badge>
                            ))}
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