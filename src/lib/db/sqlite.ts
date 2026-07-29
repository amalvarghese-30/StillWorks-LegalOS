// src/lib/db/sqlite.ts
import type {
  Case, Client, Task, Document, Employee, Ticket, Hearing, Message,
  TaskComment, TaskActivity, CalendarEvent, HearingOrder, HearingAttendance
} from "./types";

let Database: any;
try {
  Database = (await import("better-sqlite3")).default;
} catch {
  // better-sqlite3 is a native module only available in desktop/Electron builds.
  // In the browser, we'll create a mock database using localStorage
  Database = null;
}

// Mock database implementation for browser environments
class MockDB {
  private prepare(sql: string) {
    return {
      all: () => [],
      get: () => undefined,
      run: () => { },
    };
  }

  exec(sql: string) {
    // Do nothing for mock
  }

  prepareStatement(sql: string) {
    return {
      all: () => [],
      get: () => undefined,
      run: () => { },
    };
  }
}

// Create a mock database instance
const mockDb = new MockDB();

type RecordRow = Record<string, any>;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS cases (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  client TEXT NOT NULL,
  practice TEXT NOT NULL DEFAULT '',
  stage TEXT NOT NULL DEFAULT '',
  priority TEXT NOT NULL DEFAULT 'medium',
  team TEXT NOT NULL DEFAULT '[]',
  next TEXT NOT NULL DEFAULT '',
  value TEXT NOT NULL DEFAULT '0',
  status TEXT NOT NULL DEFAULT 'open',
  description TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS clients (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'individual',
  status TEXT NOT NULL DEFAULT 'active',
  contact_name TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  address TEXT NOT NULL DEFAULT '',
  notes TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tasks (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'todo',
  priority TEXT NOT NULL DEFAULT 'medium',
  assignee TEXT NOT NULL DEFAULT '',
  dueDate TEXT NOT NULL DEFAULT '',
  caseId TEXT NOT NULL DEFAULT '',
  client TEXT NOT NULL DEFAULT '',
  matter TEXT NOT NULL DEFAULT '',
  agent TEXT NOT NULL DEFAULT '',
  checklist TEXT NOT NULL DEFAULT '{}',
  reminded INTEGER NOT NULL DEFAULT 0,
  dl_warned INTEGER NOT NULL DEFAULT 0,
  remind_at TEXT NOT NULL DEFAULT '',
  is_contact_call INTEGER NOT NULL DEFAULT 0,
  files TEXT NOT NULL DEFAULT '[]',
  createdBy TEXT,
  updatedBy TEXT,
  completedAt TEXT,
  completedBy TEXT,
  deletedAt TEXT,
  deletedBy TEXT,
  parentTask TEXT,
  estimatedHours REAL,
  actualHours REAL,
  labels TEXT DEFAULT '[]',
  repeatRule TEXT,
  calendarEventId TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS documents (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT '',
  size INTEGER NOT NULL DEFAULT 0,
  v INTEGER NOT NULL DEFAULT 1,
  owner TEXT NOT NULL DEFAULT '',
  modified TEXT NOT NULL DEFAULT '',
  perm TEXT NOT NULL DEFAULT '',
  caseId TEXT NOT NULL DEFAULT '',
  uploadedBy TEXT NOT NULL DEFAULT '',
  uploadedAt TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  tags TEXT NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS employees (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT '',
  email TEXT NOT NULL DEFAULT '',
  phone TEXT NOT NULL DEFAULT '',
  department TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT '',
  manager TEXT NOT NULL DEFAULT '',
  cases INTEGER NOT NULL DEFAULT 0,
  tasks INTEGER NOT NULL DEFAULT 0,
  workload INTEGER NOT NULL DEFAULT 0,
  leave INTEGER NOT NULL DEFAULT 0,
  joinedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS tickets (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'open',
  priority TEXT NOT NULL DEFAULT 'medium',
  assignee TEXT NOT NULL DEFAULT '',
  sla TEXT NOT NULL DEFAULT '',
  owner TEXT NOT NULL DEFAULT '',
  reporter TEXT NOT NULL DEFAULT '',
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS hearings (
  id TEXT PRIMARY KEY,
  caseId TEXT NOT NULL,
  clientId TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  court TEXT NOT NULL,
  bench TEXT,
  judge TEXT,
  courtHall TEXT,
  roomNumber TEXT,
  virtualUrl TEXT,
  hearingType TEXT DEFAULT 'oral',
  status TEXT DEFAULT 'scheduled',
  scheduledAt TEXT NOT NULL,
  endAt TEXT NOT NULL,
  result TEXT,
  outcome TEXT,
  nextHearingDate TEXT,
  notes TEXT,
  createdBy TEXT,
  updatedBy TEXT,
  createdAt TEXT NOT NULL,
  updatedAt TEXT NOT NULL,
  deletedAt TEXT,
  deletedBy TEXT,
  FOREIGN KEY (caseId) REFERENCES cases(id) ON DELETE CASCADE,
  FOREIGN KEY (clientId) REFERENCES clients(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS hearing_orders (
  id TEXT PRIMARY KEY,
  hearingId TEXT NOT NULL,
  documentId TEXT NOT NULL,
  uploadedBy TEXT NOT NULL,
  orderType TEXT NOT NULL,
  summary TEXT,
  uploadedAt TEXT NOT NULL,
  FOREIGN KEY (hearingId) REFERENCES hearings(id) ON DELETE CASCADE,
  FOREIGN KEY (documentId) REFERENCES documents(id)
);

CREATE TABLE IF NOT EXISTS hearing_attendance (
  id TEXT PRIMARY KEY,
  hearingId TEXT NOT NULL,
  userId TEXT NOT NULL,
  role TEXT NOT NULL,
  status TEXT DEFAULT 'present',
  checkInAt TEXT,
  checkOutAt TEXT,
  notes TEXT,
  FOREIGN KEY (hearingId) REFERENCES hearings(id) ON DELETE CASCADE,
  FOREIGN KEY (userId) REFERENCES employees(id)
);

CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY,
  roomId TEXT NOT NULL,
  "from" TEXT NOT NULL DEFAULT '',
  body TEXT NOT NULL DEFAULT '',
  kind TEXT NOT NULL DEFAULT 'text',
  state TEXT NOT NULL DEFAULT 'sent',
  time TEXT NOT NULL,
  attachments TEXT NOT NULL DEFAULT '[]',
  mentions TEXT NOT NULL DEFAULT '[]',
  replyTo TEXT
);

CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity TEXT NOT NULL,
  entityId TEXT NOT NULL,
  action TEXT NOT NULL,
  changes TEXT NOT NULL DEFAULT '{}',
  performedBy TEXT NOT NULL DEFAULT '',
  performedAt TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS sync_queue (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity TEXT NOT NULL,
  entityId TEXT NOT NULL,
  action TEXT NOT NULL,
  payload TEXT NOT NULL DEFAULT '{}',
  queuedAt TEXT NOT NULL
);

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
CREATE INDEX IF NOT EXISTS idx_tasks_deletedAt ON tasks(deletedAt);
CREATE INDEX IF NOT EXISTS idx_tasks_status ON tasks(status);
CREATE INDEX IF NOT EXISTS idx_hearings_caseId ON hearings(caseId);
CREATE INDEX IF NOT EXISTS idx_hearings_clientId ON hearings(clientId);
CREATE INDEX IF NOT EXISTS idx_hearings_status ON hearings(status);
CREATE INDEX IF NOT EXISTS idx_hearings_scheduledAt ON hearings(scheduledAt);
CREATE INDEX IF NOT EXISTS idx_hearings_deletedAt ON hearings(deletedAt);
`;

function parseJsonFields(row: RecordRow | undefined, fields: string[]): RecordRow | undefined {
  if (!row) return row;
  for (const f of fields) {
    if (typeof row[f] === "string") {
      try {
        row[f] = JSON.parse(row[f]);
      } catch {
        /* keep as string */
      }
    }
  }
  return row;
}

function stringifyJsonFields(data: RecordRow, fields: string[]): RecordRow {
  const copy = { ...data };
  for (const f of fields) {
    if (f in copy && typeof copy[f] === "object" && copy[f] !== null) {
      copy[f] = JSON.stringify(copy[f]);
    }
  }
  return copy;
}

export class SQLiteDB {
  private db: any = null;
  private path: string;

  constructor(path: string) {
    this.path = path;
  }

  private ensure(): any {
    if (!this.db) {
      if (!Database) {
        // Return mock database for browser environment
        return mockDb;
      }
      this.db = new Database(this.path);
      this.db.pragma("journal_mode = WAL");
      this.db.pragma("foreign_keys = ON");
      this.db.exec(SCHEMA);
    }
    return this.db;
  }

  /* ------- Cases ------- */
  findAllCases(): Case[] {
    const rows = this.ensure()
      .prepare("SELECT * FROM cases ORDER BY updatedAt DESC")
      .all() as RecordRow[];
    return rows.map((r) => parseJsonFields(r, ["team"]) as unknown as Case);
  }
  findCaseById(id: string): Case | undefined {
    const row = this.ensure().prepare("SELECT * FROM cases WHERE id = ?").get(id) as
      RecordRow | undefined;
    return parseJsonFields(row, ["team"]) as unknown as Case | undefined;
  }
  createCase(data: Case): void {
    const r = stringifyJsonFields(data, ["team"]);
    this.ensure()
      .prepare(
        `INSERT INTO cases (id, title, client, practice, stage, priority, team, next, value, status, description, createdAt, updatedAt)
       VALUES (@id, @title, @client, @practice, @stage, @priority, @team, @next, @value, @status, @description, @createdAt, @updatedAt)`,
      )
      .run(r);
  }
  updateCase(id: string, data: Partial<Case>): void {
    const r = stringifyJsonFields({ ...data, id }, ["team"]);
    const sets = Object.keys(data)
      .map((k) => `${k} = @${k}`)
      .join(", ");
    this.ensure().prepare(`UPDATE cases SET ${sets} WHERE id = @id`).run(r);
  }
  deleteCase(id: string): void {
    this.ensure().prepare("DELETE FROM cases WHERE id = ?").run(id);
  }

  /* ------- Clients ------- */
  findAllClients(): Client[] {
    return this.ensure().prepare("SELECT * FROM clients ORDER BY updatedAt DESC").all() as Client[];
  }
  findClientById(id: string): Client | undefined {
    return this.ensure().prepare("SELECT * FROM clients WHERE id = ?").get(id) as
      Client | undefined;
  }
  createClient(data: Client): void {
    this.ensure()
      .prepare(
        `INSERT INTO clients (id, name, type, status, contact_name, email, phone, address, notes, createdAt, updatedAt)
       VALUES (@id, @name, @type, @status, @contact_name, @email, @phone, @address, @notes, @createdAt, @updatedAt)`,
      )
      .run(data);
  }
  updateClient(id: string, data: Partial<Client>): void {
    const r = { ...data, id };
    const sets = Object.keys(data)
      .map((k) => `${k} = @${k}`)
      .join(", ");
    this.ensure().prepare(`UPDATE clients SET ${sets} WHERE id = @id`).run(r);
  }
  deleteClient(id: string): void {
    this.ensure().prepare("DELETE FROM clients WHERE id = ?").run(id);
  }

  /* ------- Tasks ------- */
  findAllTasks(): Task[] {
    const rows = this.ensure()
      .prepare("SELECT * FROM tasks WHERE deletedAt IS NULL ORDER BY updatedAt DESC")
      .all() as RecordRow[];
    return rows.map((r) => {
      const parsed = parseJsonFields(r, ["checklist", "files", "labels"]) as Task;
      // Convert numeric booleans to boolean
      parsed.reminded = !!parsed.reminded;
      parsed.dl_warned = !!parsed.dl_warned;
      parsed.is_contact_call = !!parsed.is_contact_call;
      return parsed;
    });
  }
  findTaskById(id: string): Task | undefined {
    const row = this.ensure().prepare("SELECT * FROM tasks WHERE id = ?").get(id) as
      RecordRow | undefined;
    if (!row) return undefined;
    const parsed = parseJsonFields(row, ["checklist", "files", "labels"]) as Task;
    parsed.reminded = !!parsed.reminded;
    parsed.dl_warned = !!parsed.dl_warned;
    parsed.is_contact_call = !!parsed.is_contact_call;
    return parsed;
  }
  createTask(data: Task): void {
    const r = stringifyJsonFields(
      {
        ...data,
        reminded: data.reminded ? 1 : 0,
        dl_warned: data.dl_warned ? 1 : 0,
        is_contact_call: data.is_contact_call ? 1 : 0,
      },
      ["checklist", "files", "labels"],
    );
    this.ensure()
      .prepare(
        `INSERT INTO tasks (id, title, description, status, priority, assignee, dueDate, caseId, client, matter, agent, checklist, reminded, dl_warned, remind_at, is_contact_call, files, createdBy, updatedBy, completedAt, completedBy, deletedAt, deletedBy, parentTask, estimatedHours, actualHours, labels, repeatRule, calendarEventId, createdAt, updatedAt)
       VALUES (@id, @title, @description, @status, @priority, @assignee, @dueDate, @caseId, @client, @matter, @agent, @checklist, @reminded, @dl_warned, @remind_at, @is_contact_call, @files, @createdBy, @updatedBy, @completedAt, @completedBy, @deletedAt, @deletedBy, @parentTask, @estimatedHours, @actualHours, @labels, @repeatRule, @calendarEventId, @createdAt, @updatedAt)`,
      )
      .run(r);
  }
  updateTask(id: string, data: Partial<Task>): void {
    const r = { ...data, id };
    const sets = Object.keys(data)
      .map((k) => `${k} = @${k}`)
      .join(", ");
    this.ensure().prepare(`UPDATE tasks SET ${sets} WHERE id = @id`).run(r);
  }
  deleteTask(id: string): void {
    this.ensure().prepare("DELETE FROM tasks WHERE id = ?").run(id);
  }

  /* ------- Task Comments ------- */
  findTaskComments(taskId: string): TaskComment[] {
    const rows = this.ensure()
      .prepare("SELECT * FROM task_comments WHERE taskId = ? AND deletedAt IS NULL ORDER BY createdAt ASC")
      .all(taskId) as RecordRow[];
    return rows as TaskComment[];
  }

  createTaskComment(data: TaskComment): void {
    this.ensure()
      .prepare(
        `INSERT INTO task_comments (id, taskId, userId, comment, parentId, createdAt, updatedAt, deletedAt)
         VALUES (@id, @taskId, @userId, @comment, @parentId, @createdAt, @updatedAt, @deletedAt)`
      )
      .run(data);
  }

  updateTaskComment(id: string, data: Partial<TaskComment>): void {
    const r = { ...data, id };
    const sets = Object.keys(data)
      .map((k) => `${k} = @${k}`)
      .join(", ");
    this.ensure().prepare(`UPDATE task_comments SET ${sets} WHERE id = @id`).run(r);
  }

  deleteTaskComment(id: string): void {
    this.ensure()
      .prepare("UPDATE task_comments SET deletedAt = ? WHERE id = ?")
      .run(new Date().toISOString(), id);
  }

  /* ------- Task Activity ------- */
  findTaskActivity(taskId: string): TaskActivity[] {
    const rows = this.ensure()
      .prepare("SELECT * FROM task_activity WHERE taskId = ? ORDER BY createdAt DESC")
      .all(taskId) as RecordRow[];
    return rows as TaskActivity[];
  }

  logTaskActivity(data: Omit<TaskActivity, "id">): void {
    this.ensure()
      .prepare(
        `INSERT INTO task_activity (taskId, action, userId, oldValue, newValue, createdAt)
         VALUES (@taskId, @action, @userId, @oldValue, @newValue, @createdAt)`
      )
      .run(data);
  }

  /* ------- Calendar Events ------- */
  findAllCalendarEvents(): CalendarEvent[] {
    return this.ensure()
      .prepare("SELECT * FROM calendar_events ORDER BY start ASC")
      .all() as CalendarEvent[];
  }

  findCalendarEventById(id: string): CalendarEvent | undefined {
    return this.ensure()
      .prepare("SELECT * FROM calendar_events WHERE id = ?")
      .get(id) as CalendarEvent | undefined;
  }

  findCalendarEventsByMatter(matterId: string): CalendarEvent[] {
    return this.ensure()
      .prepare("SELECT * FROM calendar_events WHERE matterId = ? ORDER BY start ASC")
      .all(matterId) as CalendarEvent[];
  }

  createCalendarEvent(data: CalendarEvent): void {
    this.ensure()
      .prepare(
        `INSERT INTO calendar_events (
          id, title, start, end, allDay, location, matterId, clientId, taskId,
          owner, status, notes, reminder, repeatRule, color, createdBy, updatedBy, createdAt, updatedAt
        ) VALUES (
          @id, @title, @start, @end, @allDay, @location, @matterId, @clientId, @taskId,
          @owner, @status, @notes, @reminder, @repeatRule, @color, @createdBy, @updatedBy, @createdAt, @updatedAt
        )`
      )
      .run(data);
  }

  updateCalendarEvent(id: string, data: Partial<CalendarEvent>): void {
    const r = { ...data, id };
    const sets = Object.keys(data)
      .map((k) => `${k} = @${k}`)
      .join(", ");
    this.ensure().prepare(`UPDATE calendar_events SET ${sets} WHERE id = @id`).run(r);
  }

  deleteCalendarEvent(id: string): void {
    this.ensure().prepare("DELETE FROM calendar_events WHERE id = ?").run(id);
  }

  /* ------- Documents ------- */
  findAllDocuments(): Document[] {
    const rows = this.ensure()
      .prepare("SELECT * FROM documents ORDER BY uploadedAt DESC")
      .all() as RecordRow[];
    return rows.map((r) => parseJsonFields(r, ["tags"]) as unknown as Document);
  }
  findDocumentById(id: string): Document | undefined {
    const row = this.ensure().prepare("SELECT * FROM documents WHERE id = ?").get(id) as
      RecordRow | undefined;
    return parseJsonFields(row, ["tags"]) as unknown as Document | undefined;
  }
  createDocument(data: Document): void {
    const r = stringifyJsonFields(data, ["tags"]);
    this.ensure()
      .prepare(
        `INSERT INTO documents (id, name, type, size, v, owner, modified, perm, caseId, uploadedBy, uploadedAt, url, tags)
       VALUES (@id, @name, @type, @size, @v, @owner, @modified, @perm, @caseId, @uploadedBy, @uploadedAt, @url, @tags)`,
      )
      .run(r);
  }
  updateDocument(id: string, data: Partial<Document>): void {
    const r = stringifyJsonFields({ ...data, id }, ["tags"]);
    const sets = Object.keys(data)
      .map((k) => `${k} = @${k}`)
      .join(", ");
    this.ensure().prepare(`UPDATE documents SET ${sets} WHERE id = @id`).run(r);
  }
  deleteDocument(id: string): void {
    this.ensure().prepare("DELETE FROM documents WHERE id = ?").run(id);
  }

  /* ------- Employees ------- */
  findAllEmployees(): Employee[] {
    const rows = this.ensure()
      .prepare("SELECT * FROM employees ORDER BY joinedAt DESC")
      .all() as RecordRow[];
    return rows.map((r) => {
      const parsed = parseJsonFields(r, []); // No JSON fields in employees
      // Convert leave from integer to boolean
      if (typeof parsed.leave === "number") {
        (parsed as any).leave = !!parsed.leave;
      }
      return parsed as Employee;
    });
  }
  findEmployeeById(id: string): Employee | undefined {
    const row = this.ensure().prepare("SELECT * FROM employees WHERE id = ?").get(id) as
      RecordRow | undefined;
    if (!row) return undefined;
    const parsed = parseJsonFields(row, []);
    if (typeof parsed.leave === "number") {
      (parsed as any).leave = !!parsed.leave;
    }
    return parsed as Employee | undefined;
  }
  createEmployee(data: Employee): void {
    const r = {
      ...data,
      leave: data.leave ? 1 : 0,
    };
    this.ensure()
      .prepare(
        `INSERT INTO employees (id, name, role, email, phone, department, status, manager, cases, tasks, workload, leave, joinedAt)
       VALUES (@id, @name, @role, @email, @phone, @department, @status, @manager, @cases, @tasks, @workload, @leave, @joinedAt)`,
      )
      .run(r);
  }
  updateEmployee(id: string, data: Partial<Employee>): void {
    const r = {
      ...data,
      id,
      leave: data.leave !== undefined ? (data.leave ? 1 : 0) : undefined,
    };
    const sets = Object.keys(data)
      .filter((k) => k !== "leave") // leave handled separately
      .map((k) => `${k} = @${k}`)
      .join(", ");
    let updateSet = sets;
    if (data.leave !== undefined) {
      updateSet += (sets ? ", " : "") + "leave = @leave";
    }
    this.ensure().prepare(`UPDATE employees SET ${updateSet} WHERE id = @id`).run(r);
  }
  deleteEmployee(id: string): void {
    this.ensure().prepare("DELETE FROM employees WHERE id = ?").run(id);
  }

  /* ------- Tickets ------- */
  findAllTickets(): Ticket[] {
    return this.ensure().prepare("SELECT * FROM tickets ORDER BY updatedAt DESC").all() as Ticket[];
  }
  findTicketById(id: string): Ticket | undefined {
    return this.ensure().prepare("SELECT * FROM tickets WHERE id = ?").get(id) as
      Ticket | undefined;
  }
  createTicket(data: Ticket): void {
    this.ensure()
      .prepare(
        `INSERT INTO tickets (id, title, type, description, status, priority, assignee, sla, owner, reporter, createdAt, updatedAt)
       VALUES (@id, @title, @type, @description, @status, @priority, @assignee, @sla, @owner, @reporter, @createdAt, @updatedAt)`,
      )
      .run(data);
  }
  updateTicket(id: string, data: Partial<Ticket>): void {
    const r = { ...data, id };
    const sets = Object.keys(data)
      .map((k) => `${k} = @${k}`)
      .join(", ");
    this.ensure().prepare(`UPDATE tickets SET ${sets} WHERE id = @id`).run(r);
  }
  deleteTicket(id: string): void {
    this.ensure().prepare("DELETE FROM tickets WHERE id = ?").run(id);
  }

  /* ------- Hearings ------- */
  findAllHearings(): Hearing[] {
    const rows = this.ensure()
      .prepare("SELECT * FROM hearings WHERE deletedAt IS NULL ORDER BY scheduledAt ASC")
      .all() as RecordRow[];
    return rows as Hearing[];
  }

  findHearingById(id: string): Hearing | undefined {
    return this.ensure()
      .prepare("SELECT * FROM hearings WHERE id = ? AND deletedAt IS NULL")
      .get(id) as Hearing | undefined;
  }

  findHearingsByCaseId(caseId: string): Hearing[] {
    return this.ensure()
      .prepare("SELECT * FROM hearings WHERE caseId = ? AND deletedAt IS NULL ORDER BY scheduledAt ASC")
      .all(caseId) as Hearing[];
  }

  findUpcomingHearings(limit?: number): Hearing[] {
    const now = new Date().toISOString();
    const sql = `SELECT * FROM hearings WHERE scheduledAt >= ? AND status NOT IN ('completed', 'disposed', 'cancelled') AND deletedAt IS NULL ORDER BY scheduledAt ASC` +
      (limit ? " LIMIT ?" : "");
    const params = limit ? [now, limit] : [now];
    return this.ensure().prepare(sql).all(...params) as Hearing[];
  }

  findTodayHearings(): Hearing[] {
    const today = new Date();
    const start = new Date(today);
    start.setHours(0, 0, 0, 0);
    const end = new Date(today);
    end.setHours(23, 59, 59, 999);
    return this.ensure()
      .prepare("SELECT * FROM hearings WHERE scheduledAt >= ? AND scheduledAt <= ? AND deletedAt IS NULL ORDER BY scheduledAt ASC")
      .all(start.toISOString(), end.toISOString()) as Hearing[];
  }

  createHearing(data: Hearing): void {
    this.ensure()
      .prepare(`
        INSERT INTO hearings (
          id, caseId, clientId, title, description, court, bench, judge,
          courtHall, roomNumber, virtualUrl, hearingType, status,
          scheduledAt, endAt, result, outcome, nextHearingDate, notes,
          createdBy, updatedBy, createdAt, updatedAt, deletedAt, deletedBy
        ) VALUES (
          @id, @caseId, @clientId, @title, @description, @court, @bench, @judge,
          @courtHall, @roomNumber, @virtualUrl, @hearingType, @status,
          @scheduledAt, @endAt, @result, @outcome, @nextHearingDate, @notes,
          @createdBy, @updatedBy, @createdAt, @updatedAt, @deletedAt, @deletedBy
        )
      `)
      .run(data);
  }

  updateHearing(id: string, data: Partial<Hearing>): void {
    const r = { ...data, id };
    const sets = Object.keys(data)
      .filter((k) => k !== "id" && k !== "createdAt" && k !== "createdBy")
      .map((k) => `${k} = @${k}`)
      .join(", ");
    if (!sets) return;
    this.ensure().prepare(`UPDATE hearings SET ${sets} WHERE id = @id`).run(r);
  }

  deleteHearing(id: string): void {
    const now = new Date().toISOString();
    this.ensure()
      .prepare("UPDATE hearings SET deletedAt = ?, updatedAt = ? WHERE id = ?")
      .run(now, now, id);
  }

  /* ------- Hearing Orders ------- */
  findHearingOrders(hearingId: string): HearingOrder[] {
    return this.ensure()
      .prepare("SELECT * FROM hearing_orders WHERE hearingId = ? ORDER BY uploadedAt DESC")
      .all(hearingId) as HearingOrder[];
  }

  createHearingOrder(data: HearingOrder): void {
    this.ensure()
      .prepare(`
        INSERT INTO hearing_orders (id, hearingId, documentId, uploadedBy, orderType, summary, uploadedAt)
        VALUES (@id, @hearingId, @documentId, @uploadedBy, @orderType, @summary, @uploadedAt)
      `)
      .run(data);
  }

  /* ------- Hearing Attendance ------- */
  findHearingAttendance(hearingId: string): HearingAttendance[] {
    return this.ensure()
      .prepare("SELECT * FROM hearing_attendance WHERE hearingId = ?")
      .all(hearingId) as HearingAttendance[];
  }

  createHearingAttendance(data: HearingAttendance): void {
    this.ensure()
      .prepare(`
        INSERT INTO hearing_attendance (id, hearingId, userId, role, status, checkInAt, checkOutAt, notes)
        VALUES (@id, @hearingId, @userId, @role, @status, @checkInAt, @checkOutAt, @notes)
      `)
      .run(data);
  }

  updateHearingAttendance(id: string, data: Partial<HearingAttendance>): void {
    const r = { ...data, id };
    const sets = Object.keys(data)
      .filter((k) => k !== "id")
      .map((k) => `${k} = @${k}`)
      .join(", ");
    if (!sets) return;
    this.ensure().prepare(`UPDATE hearing_attendance SET ${sets} WHERE id = @id`).run(r);
  }

  /* ------- Messages ------- */
  findAllMessages(roomId: string): Message[] {
    const rows = this.ensure()
      .prepare("SELECT * FROM messages WHERE roomId = ? ORDER BY time ASC")
      .all(roomId) as RecordRow[];
    return rows.map((r) => parseJsonFields(r, ["attachments", "mentions"]) as unknown as Message);
  }
  findMessageById(id: string): Message | undefined {
    const row = this.ensure().prepare("SELECT * FROM messages WHERE id = ?").get(id) as
      RecordRow | undefined;
    return parseJsonFields(row, ["attachments", "mentions"]) as unknown as Message | undefined;
  }
  createMessage(data: Message): void {
    const r = stringifyJsonFields(data, ["attachments", "mentions"]);
    this.ensure()
      .prepare(
        `INSERT INTO messages (id, roomId, "from", body, kind, state, time, attachments, mentions, replyTo)
       VALUES (@id, @roomId, @from, @body, @kind, @state, @time, @attachments, @mentions, @replyTo)`,
      )
      .run(r);
  }
  updateMessage(id: string, data: Partial<Message>): void {
    const r = stringifyJsonFields({ ...data, id }, ["attachments", "mentions"]);
    const sets = Object.keys(data)
      .map((k) => `${k} = @${k}`)
      .join(", ");
    this.ensure().prepare(`UPDATE messages SET ${sets} WHERE id = @id`).run(r);
  }
  deleteMessage(id: string): void {
    this.ensure().prepare("DELETE FROM messages WHERE id = ?").run(id);
  }

  /* ------- Sync Queue ------- */
  enqueueChange(
    entity: string,
    entityId: string,
    action: string,
    payload: Record<string, any>,
  ): void {
    this.ensure()
      .prepare(
        `INSERT INTO sync_queue (entity, entityId, action, payload, queuedAt)
       VALUES (@entity, @entityId, @action, @payload, @queuedAt)`,
      )
      .run({
        entity,
        entityId,
        action,
        payload: JSON.stringify(payload),
        queuedAt: new Date().toISOString(),
      });
  }
  getSyncQueue(): RecordRow[] {
    return this.ensure().prepare("SELECT * FROM sync_queue ORDER BY id ASC").all() as RecordRow[];
  }
  clearSyncQueue(): void {
    this.ensure().prepare("DELETE FROM sync_queue").run();
  }

  /* ------- Settings ------- */
  getSetting(key: string): string | undefined {
    const row = this.ensure().prepare("SELECT value FROM settings WHERE key = ?").get(key) as
      RecordRow | undefined;
    return row?.value;
  }
  setSetting(key: string, value: string): void {
    this.ensure()
      .prepare("INSERT OR REPLACE INTO settings (key, value) VALUES (@key, @value)")
      .run({ key, value });
  }

  /* ------- Audit ------- */
  logAudit(
    entity: string,
    entityId: string,
    action: string,
    changes: Record<string, any>,
    performedBy: string,
  ): void {
    this.ensure()
      .prepare(
        `INSERT INTO audit_log (entity, entityId, action, changes, performedBy, performedAt)
       VALUES (@entity, @entityId, @action, @changes, @performedBy, @performedAt)`,
      )
      .run({
        entity,
        entityId,
        action,
        changes: JSON.stringify(changes),
        performedBy,
        performedAt: new Date().toISOString(),
      });
  }

  close(): void {
    if (this.db) {
      this.db.close();
      this.db = null;
    }
  }
}

export default new SQLiteDB("stillworks.db");