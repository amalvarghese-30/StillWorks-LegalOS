// src/hooks/useTasks.ts
import { useState, useCallback, useEffect, useRef } from 'react';
import { useDB } from '@/lib/db';
import { useAuth } from '@/lib/auth';
import { useRole } from '@/lib/rbac';
import { pushToast } from '@/components/enterprise';
import type { Task, TaskComment, TaskActivity } from '@/lib/db/types';

export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'blocked' | 'review' | 'completed' | 'archived';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export interface TaskWithRelations extends Task {
    comments?: TaskComment[];
    activity?: TaskActivity[];
    assigneeName?: string;
    creatorName?: string;
}

export interface CreateTaskInput {
    title: string;
    description?: string;
    status?: TaskStatus;
    priority?: TaskPriority;
    assignee?: string;
    dueDate?: string;
    matter?: string;
    client?: string;
    checklist?: Record<string, boolean>;
    files?: string[];
    estimatedHours?: number;
    parentTask?: string;
    labels?: string[];
}

export interface UpdateTaskInput extends Partial<CreateTaskInput> {
    id: string;
    completedAt?: string;
    completedBy?: string;
    actualHours?: number;
}

// Context for TaskProvider
import { createContext, useContext, type ReactNode } from 'react';

type TasksContextValue = ReturnType<typeof useTasks> | null;

const TasksContext = createContext<TasksContextValue>(null);

export function TaskProvider({ children }: { children: ReactNode }) {
    const tasksHook = useTasks();
    return <TasksContext.Provider value={ tasksHook }> { children } </TasksContext.Provider>;
}

export function useTasksContext() {
    const context = useContext(TasksContext);
    if (!context) {
        throw new Error('useTasksContext must be used within a TaskProvider');
    }
    return context;
}

// Original useTasks hook
export function useTasks() {
    const { sqlite } = useDB();
    const { user } = useAuth();
    const { can } = useRole();
    const [tasks, setTasks] = useState<TaskWithRelations[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [selectedTask, setSelectedTask] = useState<TaskWithRelations | null>(null);
    const [filter, setFilter] = useState<{
        status?: TaskStatus | 'all';
        assignee?: string;
        priority?: TaskPriority | 'all';
        matter?: string;
        search?: string;
    }>({ status: 'all' });
    const loadingRef = useRef(false);

    // Load tasks
    const loadTasks = useCallback(async () => {
        if (!sqlite || loadingRef.current) return;
        loadingRef.current = true;
        setLoading(true);
        setError(null);

        try {
            const dbTasks = sqlite.findAllTasks();
            const tasksWithRelations = dbTasks.map((task) => {
                const comments = sqlite.findTaskComments(task.id);
                const activity = sqlite.findTaskActivity(task.id);
                const assignee = task.assignee ? sqlite.findEmployeeById(task.assignee) : null;
                const creator = task.createdBy ? sqlite.findEmployeeById(task.createdBy) : null;
                return {
                    ...task,
                    comments,
                    activity,
                    assigneeName: assignee?.name,
                    creatorName: creator?.name,
                };
            });
            setTasks(tasksWithRelations);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'Failed to load tasks');
        } finally {
            setLoading(false);
            loadingRef.current = false;
        }
    }, [sqlite]);

    // Initial load
    useEffect(() => {
        loadTasks();
    }, [loadTasks]);

    // Get filtered tasks
    const getFilteredTasks = useCallback(() => {
        let result = tasks;

        if (filter.status && filter.status !== 'all') {
            result = result.filter((t) => t.status === filter.status);
        }

        if (filter.assignee) {
            result = result.filter((t) => t.assignee === filter.assignee);
        }

        if (filter.priority && filter.priority !== 'all') {
            result = result.filter((t) => t.priority === filter.priority);
        }

        if (filter.matter) {
            result = result.filter((t) => t.matter === filter.matter);
        }

        if (filter.search) {
            const searchLower = filter.search.toLowerCase();
            result = result.filter(
                (t) =>
                    t.title.toLowerCase().includes(searchLower) ||
                    (t.description || '').toLowerCase().includes(searchLower) ||
                    (t.matter || '').toLowerCase().includes(searchLower)
            );
        }

        return result;
    }, [tasks, filter]);

    // Create task
    const createTask = useCallback(
        async (input: CreateTaskInput): Promise<Task> => {
            if (!can('task.create')) {
                throw new Error('Permission denied: task.create');
            }

            if (!sqlite) throw new Error('Database not available');
            if (!user) throw new Error('User not authenticated');

            const now = new Date().toISOString();
            const task: Task = {
                id: `T-${Date.now()}`,
                title: input.title,
                description: input.description || '',
                status: input.status || 'todo',
                priority: input.priority || 'medium',
                assignee: input.assignee || '',
                dueDate: input.dueDate || '',
                matter: input.matter || '',
                client: input.client || '',
                agent: '',
                checklist: JSON.stringify(input.checklist || {}),
                reminded: 0,
                dl_warned: 0,
                remind_at: '',
                is_contact_call: 0,
                files: JSON.stringify(input.files || []),
                createdBy: user.id,
                updatedBy: user.id,
                createdAt: now,
                updatedAt: now,
                completedAt: null,
                completedBy: null,
                deletedAt: null,
                deletedBy: null,
                parentTask: input.parentTask || null,
                estimatedHours: input.estimatedHours || null,
                actualHours: null,
                labels: JSON.stringify(input.labels || []),
                repeatRule: null,
                calendarEventId: null,
                caseId: '',
            };

            try {
                sqlite.createTask(task);

                // Log activity
                sqlite.logTaskActivity({
                    taskId: task.id,
                    action: 'created',
                    userId: user.id,
                    oldValue: null,
                    newValue: JSON.stringify({ title: task.title }),
                    createdAt: now,
                });

                // Update local state with optimistic update
                setTasks((prev) => [
                    {
                        ...task,
                        comments: [],
                        activity: [{ action: 'created', userId: user.id, createdAt: now }],
                        assigneeName: null,
                        creatorName: user.name,
                    },
                    ...prev,
                ]);

                pushToast({ tone: 'success', title: 'Task created', description: task.title });
                return task;
            } catch (err) {
                pushToast({ tone: 'error', title: 'Failed to create task', description: err instanceof Error ? err.message : 'Unknown error' });
                throw err;
            }
        },
        [sqlite, user, can]
    );

    // Update task
    const updateTask = useCallback(
        async (input: UpdateTaskInput): Promise<Task> => {
            if (!can('task.edit')) {
                throw new Error('Permission denied: task.edit');
            }

            if (!sqlite) throw new Error('Database not available');
            if (!user) throw new Error('User not authenticated');

            const existing = tasks.find((t) => t.id === input.id);
            if (!existing) throw new Error('Task not found');

            const now = new Date().toISOString();
            const updates: Partial<Task> = {
                updatedAt: now,
                updatedBy: user.id,
            };

            const changes: Record<string, { old: any; new: any }> = {};

            // Track changes for activity log
            const fields: (keyof CreateTaskInput)[] = [
                'title',
                'description',
                'status',
                'priority',
                'assignee',
                'dueDate',
                'matter',
                'client',
                'estimatedHours',
            ];

            for (const field of fields) {
                if (input[field] !== undefined && input[field] !== existing[field as keyof Task]) {
                    changes[field] = { old: existing[field as keyof Task], new: input[field] };
                    updates[field as keyof Task] = input[field] as any;
                }
            }

            if (input.checklist !== undefined) {
                const oldChecklist = JSON.parse(existing.checklist || '{}');
                const newChecklist = input.checklist;
                changes.checklist = { old: oldChecklist, new: newChecklist };
                updates.checklist = JSON.stringify(newChecklist);
            }

            if (input.files !== undefined) {
                const oldFiles = JSON.parse(existing.files || '[]');
                const newFiles = input.files;
                changes.files = { old: oldFiles, new: newFiles };
                updates.files = JSON.stringify(newFiles);
            }

            if (input.labels !== undefined) {
                const oldLabels = JSON.parse(existing.labels || '[]');
                const newLabels = input.labels;
                changes.labels = { old: oldLabels, new: newLabels };
                updates.labels = JSON.stringify(newLabels);
            }

            if (input.status === 'completed' && existing.status !== 'completed') {
                updates.completedAt = now;
                updates.completedBy = user.id;
            }

            if (input.status === 'archived' && existing.status !== 'archived') {
                updates.deletedAt = now;
                updates.deletedBy = user.id;
            }

            try {
                sqlite.updateTask(input.id, updates);

                // Log activity for each change
                for (const [field, change] of Object.entries(changes)) {
                    sqlite.logTaskActivity({
                        taskId: input.id,
                        action: 'updated',
                        userId: user.id,
                        oldValue: JSON.stringify(change.old),
                        newValue: JSON.stringify(change.new),
                        createdAt: now,
                    });
                }

                // Update local state
                setTasks((prev) =>
                    prev.map((t) => {
                        if (t.id !== input.id) return t;
                        const updated = { ...t, ...updates };
                        // Re-fetch comments and activity
                        const comments = sqlite.findTaskComments(input.id);
                        const activity = sqlite.findTaskActivity(input.id);
                        const assignee = updated.assignee ? sqlite.findEmployeeById(updated.assignee) : null;
                        const creator = updated.createdBy ? sqlite.findEmployeeById(updated.createdBy) : null;
                        return {
                            ...updated,
                            comments,
                            activity,
                            assigneeName: assignee?.name,
                            creatorName: creator?.name,
                        };
                    })
                );

                pushToast({ tone: 'success', title: 'Task updated', description: input.title });
                return { ...existing, ...updates } as Task;
            } catch (err) {
                pushToast({ tone: 'error', title: 'Failed to update task', description: err instanceof Error ? err.message : 'Unknown error' });
                throw err;
            }
        },
        [sqlite, user, can, tasks]
    );

    // Delete task (soft delete)
    const deleteTask = useCallback(
        async (id: string): Promise<void> => {
            if (!can('task.delete')) {
                throw new Error('Permission denied: task.delete');
            }

            if (!sqlite) throw new Error('Database not available');
            if (!user) throw new Error('User not authenticated');

            const task = tasks.find((t) => t.id === id);
            if (!task) throw new Error('Task not found');

            const now = new Date().toISOString();

            try {
                sqlite.updateTask(id, {
                    deletedAt: now,
                    deletedBy: user.id,
                    status: 'archived',
                    updatedAt: now,
                    updatedBy: user.id,
                });

                sqlite.logTaskActivity({
                    taskId: id,
                    action: 'deleted',
                    userId: user.id,
                    oldValue: null,
                    newValue: JSON.stringify({ title: task.title }),
                    createdAt: now,
                });

                // Remove from local state
                setTasks((prev) => prev.filter((t) => t.id !== id));

                pushToast({
                    tone: 'success',
                    title: 'Task archived',
                    description: task.title,
                    undo: () => {
                        // Undo delete (restore)
                        sqlite.updateTask(id, {
                            deletedAt: null,
                            deletedBy: null,
                            status: task.status || 'todo',
                            updatedAt: new Date().toISOString(),
                            updatedBy: user.id,
                        });
                        loadTasks();
                        pushToast({ tone: 'info', title: 'Task restored', description: task.title });
                    },
                });
            } catch (err) {
                pushToast({ tone: 'error', title: 'Failed to delete task', description: err instanceof Error ? err.message : 'Unknown error' });
                throw err;
            }
        },
        [sqlite, user, can, tasks, loadTasks]
    );

    // Assign task
    const assignTask = useCallback(
        async (id: string, assigneeId: string): Promise<void> => {
            if (!can('task.assign')) {
                throw new Error('Permission denied: task.assign');
            }

            const task = tasks.find((t) => t.id === id);
            if (!task) throw new Error('Task not found');

            await updateTask({ id, assignee: assigneeId });

            // Send notification to assignee
            const assignee = sqlite?.findEmployeeById(assigneeId);
            if (assignee) {
                pushToast({
                    tone: 'info',
                    title: 'Task assigned',
                    description: `Assigned to ${assignee.name}: ${task.title}`,
                });
            }
        },
        [tasks, updateTask, sqlite]
    );

    // Add comment
    const addComment = useCallback(
        async (taskId: string, comment: string, parentId?: string): Promise<TaskComment> => {
            if (!can('task.comment')) {
                throw new Error('Permission denied: task.comment');
            }

            if (!sqlite) throw new Error('Database not available');
            if (!user) throw new Error('User not authenticated');

            const now = new Date().toISOString();
            const commentObj: TaskComment = {
                id: `c-${Date.now()}`,
                taskId,
                userId: user.id,
                comment,
                parentId: parentId || null,
                createdAt: now,
                updatedAt: now,
                deletedAt: null,
            };

            try {
                sqlite.createTaskComment(commentObj);

                sqlite.logTaskActivity({
                    taskId,
                    action: 'commented',
                    userId: user.id,
                    oldValue: null,
                    newValue: JSON.stringify({ comment: comment.substring(0, 100) }),
                    createdAt: now,
                });

                // Update local state
                setTasks((prev) =>
                    prev.map((t) => {
                        if (t.id !== taskId) return t;
                        return {
                            ...t,
                            comments: [...(t.comments || []), commentObj],
                        };
                    })
                );

                return commentObj;
            } catch (err) {
                pushToast({ tone: 'error', title: 'Failed to add comment', description: err instanceof Error ? err.message : 'Unknown error' });
                throw err;
            }
        },
        [sqlite, user, can]
    );

    // Get task by ID
    const getTask = useCallback(
        (id: string): TaskWithRelations | undefined => {
            return tasks.find((t) => t.id === id);
        },
        [tasks]
    );

    // Refresh tasks
    const refresh = useCallback(async () => {
        await loadTasks();
    }, [loadTasks]);

    return {
        tasks,
        filteredTasks: getFilteredTasks(),
        loading,
        error,
        selectedTask,
        setSelectedTask,
        filter,
        setFilter,
        createTask,
        updateTask,
        deleteTask,
        assignTask,
        addComment,
        getTask,
        refresh,
    };
}

export default useTasks;