import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { DBSyncStatus } from "./types";
import type { MongoDB } from "./mongo";
import type { SQLiteDB } from "./sqlite";
import mongo from "./mongo";
import sqlite from "./sqlite";

export type {
  Case,
  Client,
  Task,
  Document,
  Employee,
  Ticket,
  User,
  Hearing,
  Message,
  DBConfig,
  DBSyncStatus,
  DBProviderProps,
} from "./types";

export interface DBCtx {
  mongo: MongoDB;
  sqlite: SQLiteDB;
  isOnline: boolean;
  syncStatus: DBSyncStatus;
  syncNow: () => Promise<void>;
}

const Ctx = createContext<DBCtx | null>(null);

export default function DBProvider({ children }: { children: ReactNode }) {
  const [isOnline, setIsOnline] = useState<boolean>(() => {
    if (typeof navigator !== "undefined") return navigator.onLine;
    return true;
  });
  const [syncStatus, setSyncStatus] = useState<DBSyncStatus>(() => {
    const lastSyncAt =
      typeof window !== "undefined" ? (sqlite.getSetting("lastSyncAt") ?? null) : null;
    return {
      lastSyncAt,
      pendingChanges: 0,
      isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
    };
  });

  // Listen for online/offline events
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleOnline = () => {
      setIsOnline(true);
      setSyncStatus((prev) => ({ ...prev, isOnline: true }));
    };
    const handleOffline = () => {
      setIsOnline(false);
      setSyncStatus((prev) => ({ ...prev, isOnline: false }));
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);

    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  // Refresh pending changes count periodically
  useEffect(() => {
    const updatePending = () => {
      try {
        const queue = sqlite.getSyncQueue();
        setSyncStatus((prev) => ({ ...prev, pendingChanges: queue.length }));
      } catch {
        /* sqlite may not be available */
      }
    };
    updatePending();
    const id = setInterval(updatePending, 5000);
    return () => clearInterval(id);
  }, []);

  const syncNow = useCallback(async () => {
    const lastSyncAt = new Date().toISOString();

    try {
      if (mongo.isConnected()) {
        await mongo.syncFromSQLite(sqlite);
        await mongo.syncToSQLite(sqlite);
      }
    } catch (err) {
      console.warn("[db] sync failed", err);
    }

    setSyncStatus({
      lastSyncAt,
      pendingChanges: 0,
      isOnline: typeof navigator !== "undefined" ? navigator.onLine : true,
    });
  }, []);

  const value = useMemo<DBCtx>(
    () => ({ mongo, sqlite, isOnline, syncStatus, syncNow }),
    [isOnline, syncStatus, syncNow],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useDB(): DBCtx {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDB must be used inside <DBProvider>");
  return c;
}

export { mongo, sqlite };
