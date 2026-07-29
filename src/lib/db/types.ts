// src/lib/db/types.ts - Add these types

export interface Hearing {
  id: string;
  caseId: string;
  clientId: string;
  title: string;
  description: string;
  court: string;
  bench: string;
  judge: string;
  courtHall: string;
  roomNumber: string;
  virtualUrl: string;
  hearingType: 'oral' | 'written' | 'virtual' | 'hybrid';
  status: 'scheduled' | 'confirmed' | 'adjourned' | 'in_progress' | 'completed' | 'judgment_reserved' | 'disposed' | 'cancelled';
  scheduledAt: string;
  endAt: string;
  result: string;
  outcome: string;
  nextHearingDate: string;
  notes: string;
  createdBy: string;
  updatedBy: string;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
  deletedBy: string | null;
}

export interface HearingOrder {
  id: string;
  hearingId: string;
  documentId: string;
  uploadedBy: string;
  orderType: 'court_order' | 'interim_order' | 'judgment' | 'evidence' | 'transcript' | 'other';
  summary: string;
  uploadedAt: string;
}

export interface HearingAttendance {
  id: string;
  hearingId: string;
  userId: string;
  role: 'lawyer' | 'associate' | 'client' | 'witness' | 'support' | 'other';
  status: 'present' | 'absent' | 'proxy' | 'virtual';
  checkInAt: string | null;
  checkOutAt: string | null;
  notes: string;
}

// src/lib/db/sqlite.ts - Add tables

// Add to SCHEMA:
`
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

CREATE INDEX IF NOT EXISTS idx_hearings_caseId ON hearings(caseId);
CREATE INDEX IF NOT EXISTS idx_hearings_clientId ON hearings(clientId);
CREATE INDEX IF NOT EXISTS idx_hearings_status ON hearings(status);
CREATE INDEX IF NOT EXISTS idx_hearings_scheduledAt ON hearings(scheduledAt);
CREATE INDEX IF NOT EXISTS idx_hearings_deletedAt ON hearings(deletedAt);
`