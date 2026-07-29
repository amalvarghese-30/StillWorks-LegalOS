// src/routes/tasks.tsx
import { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Filter, LayoutGrid, List, Plus, Search, Calendar as CalendarIcon,
  CheckCircle2, Circle, ChevronRight, MoreHorizontal, Edit, Trash2,
  Check, X, Clock, Flag, User, Briefcase, AlertTriangle
} from 'lucide-react';
import { Avatar, Badge, Btn, PageHeader, Panel, Tabs } from '@/components/page';
import { BottomSheet } from '@/components/mobile-nav';
import { TaskDialog } from '@/components/tasks/TaskDialog';
import { TaskComments } from '@/components/tasks/TaskComments';
import { TaskActivity } from '@/components/tasks/TaskActivity';
import { TaskChecklist } from '@/components/tasks/TaskChecklist';
import { useTasks } from '@/hooks/useTasks';
import { useRole } from '@/lib/rbac';
import { EmptyState, Skeleton, pushToast } from '@/components/enterprise';

const COLUMNS = [
  { key: 'backlog', label: 'Backlog', tone: 'neutral' as const },
  { key: 'todo', label: 'To Do', tone: 'info' as const },
  { key: 'in_progress', label: 'In Progress', tone: 'primary' as const },
  { key: 'blocked', label: 'Blocked', tone: 'danger' as const },
  { key: 'review', label: 'In Review', tone: 'warning' as const },
  { key: 'completed', label: 'Done', tone: 'success' as const },
];

export default function TasksPage() {
  const { can } = useRole();
  const {
    tasks,
    filteredTasks,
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
    refresh,
  } = useTasks();

  const [view, setView] = useState<'board' | 'list'>('board');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<typeof selectedTask>(null);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const completedTaskCount = tasks.filter((task) => ['completed', 'done'].includes(task.status)).length;

  // Get tasks for a specific column
  const getTasksForColumn = useCallback((columnKey: string) => {
    return filteredTasks.filter((t) => {
      const statusMap: Record<string, string> = {
        backlog: 'backlog',
        todo: 'todo',
        in_progress: 'in_progress',
        blocked: 'blocked',
        review: 'review',
        completed: 'completed',
      };
      return statusMap[t.status as string] === columnKey ||
        (columnKey === 'backlog' && !['todo', 'in_progress', 'blocked', 'review', 'completed', 'done'].includes(t.status as string));
    });
  }, [filteredTasks]);

  // Handle task creation
  const handleCreateTask = async (data: any) => {
    await createTask(data);
    setDialogOpen(false);
  };

  // Handle task update
  const handleUpdateTask = async (data: any) => {
    await updateTask(data);
    setDialogOpen(false);
    setEditingTask(null);
  };

  // Handle task deletion
  const handleDeleteTask = async (id: string) => {
    await deleteTask(id);
    setDialogOpen(false);
    setEditingTask(null);
  };

  // Handle status change (drag and drop)
  const handleStatusChange = async (taskId: string, newStatus: string) => {
    const task = tasks.find((t) => t.id === taskId);
    if (!task) return;
    await updateTask({ id: taskId, status: newStatus as any });
  };

  // Get priority badge tone
  const getPriorityTone = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'danger';
      case 'high': return 'warning';
      case 'medium': return 'info';
      default: return 'neutral';
    }
  };

  // Get status badge tone
  const getStatusTone = (status: string) => {
    switch (status) {
      case 'completed':
      case 'done': return 'success';
      case 'blocked': return 'danger';
      case 'in_progress': return 'primary';
      case 'review': return 'warning';
      case 'todo': return 'info';
      default: return 'neutral';
    }
  };

  // Render loading state
  if (loading) {
    return <TasksSkeleton />;
  }

  // Render error state
  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <EmptyState
          icon={AlertTriangle}
          title="Failed to load tasks"
          description={error}
          primary={{ label: 'Try again', onClick: refresh }}
        />
      </div>
    );
  }

  return (
    <div className="h-full">
      <div className="flex h-full flex-col">
        <PageHeader
          breadcrumbs={[{ label: 'Workspace' }, { label: 'Tasks' }]}
          title="Tasks"
          description={`${filteredTasks.length} tasks · ${completedTaskCount} completed`}
          actions={
            <div className="flex items-center gap-2">
              <div className="flex h-8 rounded-md border border-border bg-surface p-0.5">
                <button
                  onClick={() => setView('board')}
                  className={`flex h-full items-center gap-1 rounded px-2 text-[12px] ${view === 'board' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  Board
                </button>
                <button
                  onClick={() => setView('list')}
                  className={`flex h-full items-center gap-1 rounded px-2 text-[12px] ${view === 'list' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  <List className="h-3.5 w-3.5" />
                  List
                </button>
              </div>
              {can('task.create') && (
                <Btn
                  variant="primary"
                  onClick={() => {
                    setEditingTask(null);
                    setDialogOpen(true);
                  }}
                >
                  <Plus className="h-3.5 w-3.5" />
                  New task
                </Btn>
              )}
            </div>
          }
          tabs={
            <Tabs
              active={filter.status || 'all'}
              onTabChange={(key) => setFilter({ ...filter, status: key as any || 'all' })}
              items={[
                { key: 'all', label: 'All', count: filteredTasks.length },
                { key: 'todo', label: 'To Do', count: getTasksForColumn('todo').length },
                { key: 'in_progress', label: 'In Progress', count: getTasksForColumn('in_progress').length },
                { key: 'blocked', label: 'Blocked', count: getTasksForColumn('blocked').length },
                { key: 'review', label: 'In Review', count: getTasksForColumn('review').length },
                { key: 'completed', label: 'Done', count: getTasksForColumn('completed').length },
              ]}
            />
          }
        />

        <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
          <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2 text-[12.5px]">
            <Search className="h-3.5 w-3.5 text-muted-foreground" />
            <input
              placeholder="Search tasks..."
              className="w-64 bg-transparent focus:outline-none"
              value={filter.search || ''}
              onChange={(e) => setFilter({ ...filter, search: e.target.value })}
            />
          </div>
          <Btn
            variant="ghost"
            size="sm"
            onClick={() => setFilterSheetOpen(true)}
          >
            <Filter className="h-3.5 w-3.5" />
            Filters
          </Btn>
          <span className="ml-2 text-[12px] text-muted-foreground">
            {filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}
          </span>
        </div>

        {/* Board View */}
        {view === 'board' && (
          <div className="min-h-0 flex-1 overflow-x-auto p-4">
            <div className="flex h-full gap-3">
              {COLUMNS.map((col) => {
                const columnTasks = getTasksForColumn(col.key);
                return (
                  <div
                    key={col.key}
                    className="flex h-full w-[280px] shrink-0 flex-col"
                    onDragOver={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.add('bg-primary/5');
                    }}
                    onDragLeave={(e) => {
                      e.currentTarget.classList.remove('bg-primary/5');
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.remove('bg-primary/5');
                      const taskId = e.dataTransfer.getData('text/plain');
                      if (taskId) {
                        handleStatusChange(taskId, col.key);
                      }
                    }}
                  >
                    <div className="mb-2 flex items-center gap-2 px-1">
                      <Badge tone={col.tone}>{col.label}</Badge>
                      <span className="font-mono text-[11px] text-muted-foreground">{columnTasks.length}</span>
                      {can('task.create') && (
                        <button
                          className="ml-auto text-muted-foreground hover:text-foreground"
                          onClick={() => {
                            setEditingTask(null);
                            setDialogOpen(true);
                          }}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <div className="min-h-0 flex-1 space-y-2 overflow-y-auto rounded-lg bg-surface-2/40 p-2">
                      {columnTasks.map((task) => (
                        <TaskCard
                          key={task.id}
                          task={task}
                          onClick={() => {
                            setSelectedTask(task);
                            setEditingTask(task);
                            setDialogOpen(true);
                          }}
                        />
                      ))}
                      {columnTasks.length === 0 && (
                        <div className="py-6 text-center text-[12px] text-muted-foreground">
                          Drop tasks here
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* List View */}
        {view === 'list' && (
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full border-separate border-spacing-0 text-[13px]">
              <thead className="sticky top-0 z-10 bg-surface-2 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                <tr>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold w-8">
                    <input type="checkbox" className="accent-primary" />
                  </th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Task</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Matter</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Priority</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Status</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Assignee</th>
                  <th className="border-b border-border px-3 py-2 text-left font-semibold">Due</th>
                  <th className="border-b border-border px-3 py-2 text-right font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task.id} className="hover:bg-surface group">
                    <td className="border-b border-border/60 px-3 py-2">
                      <input type="checkbox" className="accent-primary" />
                    </td>
                    <td className="border-b border-border/60 px-3 py-2">
                      <div className="flex flex-col">
                        <span className="font-medium">{task.title}</span>
                        <span className="font-mono text-[11px] text-muted-foreground">{task.id}</span>
                      </div>
                    </td>
                    <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{task.matter || '—'}</td>
                    <td className="border-b border-border/60 px-3 py-2">
                      <Badge tone={getPriorityTone(task.priority)}>{task.priority}</Badge>
                    </td>
                    <td className="border-b border-border/60 px-3 py-2">
                      <Badge tone={getStatusTone(task.status)}>{task.status}</Badge>
                    </td>
                    <td className="border-b border-border/60 px-3 py-2">
                      {task.assignee ? (
                        <div className="flex items-center gap-1.5">
                          <Avatar name={task.assigneeName || task.assignee} size={18} />
                          <span className="text-muted-foreground">{task.assigneeName || task.assignee}</span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground">Unassigned</span>
                      )}
                    </td>
                    <td className="border-b border-border/60 px-3 py-2">
                      {task.dueDate ? (
                        <span className="font-mono text-[12px] text-muted-foreground">
                          {new Date(task.dueDate).toLocaleDateString()}
                        </span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="border-b border-border/60 px-3 py-2 text-right">
                      <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Btn
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setSelectedTask(task);
                            setEditingTask(task);
                            setDialogOpen(true);
                          }}
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </Btn>
                        {can('task.delete') && (
                          <Btn
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              if (confirm(`Delete task "${task.title}"?`)) {
                                deleteTask(task.id);
                              }
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-destructive" />
                          </Btn>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Task Dialog */}
      <TaskDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingTask(null);
        }}
        task={editingTask}
        onSave={handleCreateTask}
        onUpdate={handleUpdateTask}
        onDelete={can('task.delete') ? handleDeleteTask : undefined}
      />

      {/* Filter Sheet */}
      <BottomSheet
        title="Filter tasks"
        onClose={() => setFilterSheetOpen(false)}
        open={filterSheetOpen}
      >
        <div className="space-y-4 p-4">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
              Status
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['all', ...COLUMNS.map(c => c.key)].map((v) => (
                <button
                  key={v}
                  onClick={() => setFilter({ ...filter, status: v as any })}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium ${filter.status === v || (v === 'all' && !filter.status)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface text-muted-foreground'
                    }`}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
              Priority
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['all', 'low', 'medium', 'high', 'urgent'].map((v) => (
                <button
                  key={v}
                  onClick={() => setFilter({ ...filter, priority: v as any })}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium ${filter.priority === v || (v === 'all' && !filter.priority)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface text-muted-foreground'
                    }`}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => {
                setFilter({ status: 'all', priority: 'all', search: '' });
                setFilterSheetOpen(false);
              }}
              className="h-11 flex-1 rounded-lg border border-border bg-surface text-[13px] font-semibold"
            >
              Reset all
            </button>
            <button
              onClick={() => setFilterSheetOpen(false)}
              className="h-11 flex-1 rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground"
            >
              Apply
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

// Task Card for board view
function TaskCard({
  task,
  onClick,
}: {
  task: any;
  onClick: () => void;
}) {
  const priorityColors = {
    urgent: 'border-destructive/40 bg-destructive/5',
    high: 'border-warning/40 bg-warning/5',
    medium: 'border-info/40 bg-info/5',
    low: 'border-border bg-surface',
  };

  return (
    <article
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData('text/plain', task.id);
      }}
      onClick={onClick}
      className={`cursor-grab rounded-md border-l-2 p-2.5 shadow-sm transition-all hover:shadow-md ${priorityColors[task.priority as keyof typeof priorityColors] || 'border-border bg-surface'
        }`}
      style={{
        borderLeftColor: task.priority === 'urgent' ? '#dc2626' :
          task.priority === 'high' ? '#d97706' :
            task.priority === 'medium' ? '#2563eb' : '#94a3b8'
      }}
    >
      <div className="mb-1 flex items-center gap-2 text-[11px] text-muted-foreground">
        <span className="font-mono">{task.id}</span>
        <span>·</span>
        <span className="truncate">{task.matter || 'No matter'}</span>
      </div>
      <div className="text-[13px] font-medium leading-snug">{task.title}</div>
      <div className="mt-2 flex items-center gap-1.5">
        <Badge tone={task.priority === 'urgent' ? 'danger' :
          task.priority === 'high' ? 'warning' :
            task.priority === 'medium' ? 'info' : 'neutral'}>
          {task.priority}
        </Badge>
        {task.dueDate && (
          <span className="font-mono text-[10.5px] text-muted-foreground">
            {new Date(task.dueDate).toLocaleDateString()}
          </span>
        )}
        {task.assignee && (
          <span className="ml-auto">
            <Avatar name={task.assigneeName || task.assignee} size={20} />
          </span>
        )}
      </div>
    </article>
  );
}

// Skeleton component
function TasksSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border bg-background p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <Skeleton className="h-7 w-72 rounded-md" />
      </div>
      <div className="flex-1 overflow-x-auto p-4">
        <div className="flex h-full gap-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="w-[280px] shrink-0 flex flex-col">
              <div className="mb-2 flex items-center gap-2 px-1">
                <Skeleton className="h-5 w-16" />
                <Skeleton className="h-4 w-6" />
              </div>
              <div className="flex-1 space-y-2 rounded-lg bg-surface-2/40 p-2">
                {[1, 2, 3].map((j) => (
                  <Skeleton key={j} className="h-20 w-full rounded-md" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}