// src/lib/db/migrations/task_calendar_migrations.ts
export const TASK_CALENDAR_MIGRATIONS = `
-- Add new task columns
ALTER TABLE tasks ADD COLUMN createdBy TEXT;
ALTER TABLE tasks ADD COLUMN updatedBy TEXT;
ALTER TABLE tasks ADD COLUMN completedAt TEXT;
ALTER TABLE tasks ADD COLUMN completedBy TEXT;
ALTER TABLE tasks ADD COLUMN deletedAt TEXT;
ALTER TABLE tasks ADD COLUMN deletedBy TEXT;
ALTER TABLE tasks ADD COLUMN parentTask TEXT;
ALTER TABLE tasks ADD COLUMN estimatedHours REAL;
ALTER TABLE tasks ADD COLUMN actualHours REAL;
ALTER TABLE tasks ADD COLUMN labels TEXT DEFAULT '[]';
ALTER TABLE tasks ADD COLUMN repeatRule TEXT;
ALTER TABLE tasks ADD COLUMN calendarEventId TEXT;

-- Task comments table
CREATE TABLE IF NOT EXISTS task_comments (
  id TEXT PRIMARY KEY,
  taskId TEXT NOT NULL,
  userId TEXT NOT NULL,
  comment TEXT NOT NULL,
  parentId TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  deletedAt TEXT,
  FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE CASCADE,
  FOREIGN KEY (parentId) REFERENCES task_comments(id) ON DELETE CASCADE
);

-- Task activity table
CREATE TABLE IF NOT EXISTS task_activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  taskId TEXT NOT NULL,
  action TEXT NOT NULL,
  userId TEXT NOT NULL,
  oldValue TEXT,
  newValue TEXT,
  createdAt TEXT NOT NULL,
  FOREIGN KEY (taskId) REFERENCES tasks(id) ON DELETE CASCADE
);

-- Calendar events table
CREATE TABLE IF NOT EXISTS calendar_events (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  start TEXT NOT NULL,
  end TEXT NOT NULL,
  allDay INTEGER DEFAULT 0,
  location TEXT,
  matterId TEXT,
  clientId TEXT,
  taskId TEXT,
  owner TEXT,
  status TEXT DEFAULT 'scheduled',
  notes TEXT,
  reminder TEXT,
  repeatRule TEXT,
  color TEXT DEFAULT '#2563eb',
  createdBy TEXT,
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_task_comments_taskId ON task_comments(taskId);
CREATE INDEX IF NOT EXISTS idx_task_activity_taskId ON task_activity(taskId);
CREATE INDEX IF NOT EXISTS idx_calendar_events_start ON calendar_events(start);
CREATE INDEX IF NOT EXISTS idx_calendar_events_matterId ON calendar_events(matterId);
CREATE INDEX IF NOT EXISTS idx_tasks_parentTask ON tasks(parentTask);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee ON tasks(assignee);
`;