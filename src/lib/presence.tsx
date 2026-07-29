import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

/**
 * Pure-frontend collaboration simulation.
 * Deterministic roster + rotating "editing/viewing" per entity.
 * No backend. Everything here is UI.
 */

export type PresenceStatus = "online" | "busy" | "away" | "offline";

export type PresenceUser = {
  id: string;
  name: string;
  role: string;
  status: PresenceStatus;
  lastSeenMinutes: number;
};

export type EntityPresence = {
  viewers: PresenceUser[];
  editor: PresenceUser | null;
  editingSince: number; // ms epoch
  lastUpdatedBy: PresenceUser;
  lastUpdatedAt: number; // ms epoch
  locked: boolean;
};

const ROSTER: PresenceUser[] = [
  {
    id: "u-priya",
    name: "Priya Sharma",
    role: "Senior Lawyer",
    status: "online",
    lastSeenMinutes: 0,
  },
  { id: "u-rohan", name: "Rohan Mehta", role: "Lawyer", status: "online", lastSeenMinutes: 0 },
  { id: "u-anika", name: "Anika Rao", role: "Jr. Lawyer", status: "busy", lastSeenMinutes: 0 },
  {
    id: "u-meera",
    name: "Meera Nair",
    role: "Documentation",
    status: "online",
    lastSeenMinutes: 0,
  },
  { id: "u-vikram", name: "Vikram Iyer", role: "Associate", status: "online", lastSeenMinutes: 0 },
  { id: "u-arvind", name: "Arvind Menon", role: "Admin", status: "away", lastSeenMinutes: 12 },
  { id: "u-suresh", name: "Suresh Bhat", role: "Accountant", status: "online", lastSeenMinutes: 0 },
  { id: "u-devika", name: "Devika Bhat", role: "Office Staff", status: "busy", lastSeenMinutes: 0 },
  { id: "u-sarah", name: "Sarah Thomas", role: "Sr. Lawyer", status: "online", lastSeenMinutes: 0 },
  { id: "u-amal", name: "Amal Verma", role: "Paralegal", status: "online", lastSeenMinutes: 0 },
  {
    id: "u-john",
    name: "John Fernandes",
    role: "Doc Executive",
    status: "offline",
    lastSeenMinutes: 42,
  },
  { id: "u-nikhil", name: "Nikhil Rao", role: "Reception", status: "online", lastSeenMinutes: 0 },
];

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h = (h ^ s.charCodeAt(i)) * 16777619;
  }
  return Math.abs(h >>> 0);
}

type Bucket = {
  viewerIds: string[];
  editorId: string | null;
  editingSince: number;
  lastUpdatedById: string;
  lastUpdatedAt: number;
  locked: boolean;
};

// Global tick — one interval, many subscribers.
let TICK = 0;
const listeners = new Set<() => void>();
let started = false;
function ensureStarted() {
  if (started || typeof window === "undefined") return;
  started = true;
  setInterval(() => {
    TICK++;
    listeners.forEach((l) => l());
  }, 6000);
}
function subscribe(fn: () => void) {
  ensureStarted();
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}
function getSnapshot() {
  return TICK;
}
function getServerSnapshot() {
  return 0;
}
function useTick() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

function bucketFor(entityId: string, tick: number): Bucket {
  const seed = hash(entityId);
  const nViewers = 1 + ((seed + tick) % 4);
  const viewerIds: string[] = [];
  for (let i = 0; i < nViewers; i++) {
    viewerIds.push(ROSTER[(seed + i + tick * 3) % ROSTER.length]!.id);
  }
  const hasEditor = (seed + tick) % 3 !== 0;
  const editorId = hasEditor ? ROSTER[(seed * 7 + tick * 5) % ROSTER.length]!.id : null;
  const editingSince = Date.now() - (((seed + tick) % 30) + 1) * 60_000;
  const lastUpdatedById = ROSTER[(seed * 3) % ROSTER.length]!.id;
  const lastUpdatedAt = Date.now() - ((seed % 40) + 1) * 60_000;
  return {
    viewerIds: Array.from(new Set(viewerIds)),
    editorId,
    editingSince,
    lastUpdatedById,
    lastUpdatedAt,
    locked: hasEditor && seed % 5 === 0,
  };
}

function byId(id: string): PresenceUser {
  return ROSTER.find((u) => u.id === id) ?? ROSTER[0]!;
}

export function usePresenceFor(entityId: string | undefined): EntityPresence {
  const tick = useTick();
  return useMemo(() => {
    const b = bucketFor(entityId ?? "global", tick);
    try {
      return {
        viewers: b.viewerIds.map(byId),
        editor: b.editorId ? byId(b.editorId) : null,
        editingSince: b.editingSince,
        lastUpdatedBy: byId(b.lastUpdatedById),
        lastUpdatedAt: b.lastUpdatedAt,
        locked: b.locked,
      };
    } catch {
      // [FUTURE] Fallback when data isn't available.
      return {
        viewers: [],
        editor: null,
        editingSince: 0,
        lastUpdatedBy: {
          id: "",
          name: "",
          role: "",
          status: "offline" as const,
          lastSeenMinutes: 0,
        },
        lastUpdatedAt: 0,
        locked: false,
      };
    }
  }, [entityId, tick]);
}

export function useRoster(): PresenceUser[] {
  useTick(); // rerender on tick so statuses feel live
  return ROSTER;
}

export function useOnlineCount(): number {
  useTick();
  return ROSTER.filter((u) => u.status === "online").length;
}

export function useServerTime(): Date {
  const [now, setNow] = useState<Date>(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
}

/** Formats "5m ago", "2h ago", "just now". */
export function relativeTime(ms: number, now = Date.now()): string {
  const diff = Math.max(0, now - ms);
  const s = Math.floor(diff / 1000);
  if (s < 30) return "just now";
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return `${d}d ago`;
}

/* -------------------------------------------------------------- */
/* Notification bus — realtime toaster feed                       */
/* -------------------------------------------------------------- */

export type NotifKind =
  "task" | "case" | "chat" | "approval" | "security" | "storage" | "system" | "support";

export type NotifEvent = {
  id: string;
  kind: NotifKind;
  title: string;
  body?: string;
  when: number;
  to?: string;
};

type NotifCtx = {
  events: NotifEvent[];
  push: (e: Omit<NotifEvent, "id" | "when">) => void;
  clear: (id: string) => void;
};

const NotifC = createContext<NotifCtx | null>(null);

const SEEDS: Omit<NotifEvent, "id" | "when">[] = [
  {
    kind: "chat",
    title: "Rohan mentioned you in CS-2041",
    body: '"Can you check §4.2 before we send?"',
    to: "/chat",
  },
  {
    kind: "task",
    title: "T-8299 assigned to you",
    body: "Lease amendment review · due Fri",
    to: "/tasks",
  },
  {
    kind: "approval",
    title: "Approval requested",
    body: "PO-4471 waiting on your review",
    to: "/approvals",
  },
  {
    kind: "case",
    title: "New hearing scheduled",
    body: "CS-2118 · 24 Jul · Bombay HC",
    to: "/calendar",
  },
  {
    kind: "storage",
    title: "Upload complete",
    body: "Motion_to_Dismiss_v5.pdf indexed",
    to: "/documents",
  },
  {
    kind: "security",
    title: "New sign-in on Chrome / Mac",
    body: "Mumbai, IN · Just now",
    to: "/user-settings",
  },
  { kind: "system", title: "Sync complete", body: "All entities up to date", to: "/activity" },
  {
    kind: "support",
    title: "TK-1408 · SLA breached",
    body: "Now escalated to Accounts lead",
    to: "/tickets",
  },
];

export function PresenceProvider({ children }: { children: ReactNode }) {
  const [events, setEvents] = useState<NotifEvent[]>([]);
  const push: NotifCtx["push"] = (e) => {
    setEvents((prev) =>
      [{ ...e, id: Math.random().toString(36).slice(2), when: Date.now() }, ...prev].slice(0, 40),
    );
  };
  const clear = (id: string) => setEvents((prev) => prev.filter((e) => e.id !== id));

  // Fire synthetic notifications every ~15s.
  useEffect(() => {
    if (typeof window === "undefined") return;
    let i = 0;
    const id = setInterval(() => {
      const seed = SEEDS[i % SEEDS.length]!;
      i++;
      setEvents((prev) =>
        [{ ...seed, id: Math.random().toString(36).slice(2), when: Date.now() }, ...prev].slice(
          0,
          40,
        ),
      );
    }, 15000);
    return () => clearInterval(id);
  }, []);

  const value = useMemo(() => ({ events, push, clear }), [events]);
  return <NotifC.Provider value={value}>{children}</NotifC.Provider>;
}

export function useNotif() {
  const c = useContext(NotifC);
  if (!c) {
    // [FUTURE] PresenceProvider not mounted — return safe no-op fallback.
    return { events: [], push: () => {}, clear: () => {} } as NotifCtx;
  }
  return c;
}
