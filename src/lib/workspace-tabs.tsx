import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Tab = {
  id: string; // stable — usually the route path
  title: string;
  to: string;
  icon?: string;
  pinned?: boolean;
  entity?: { type: string; id: string };
};

type Ctx = {
  tabs: Tab[];
  activeId: string | null;
  open: (tab: Omit<Tab, "id"> & { id?: string }) => void;
  close: (id: string) => void;
  activate: (id: string) => void;
  pin: (id: string, pinned: boolean) => void;
  reorder: (from: number, to: number) => void;
  closeAll: () => void;
  closeOthers: (id: string) => void;
};

const KEY = "sw.tabs.v1";
const TabsContext = createContext<Ctx | null>(null);

export function WorkspaceTabsProvider({ children }: { children: ReactNode }) {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { tabs: Tab[]; activeId: string | null };
        setTabs(parsed.tabs ?? []);
        setActiveId(parsed.activeId ?? null);
      }
    } catch {}
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ tabs, activeId }));
    } catch {}
  }, [tabs, activeId]);

  const open = useCallback((t: Omit<Tab, "id"> & { id?: string }) => {
    const id = t.id ?? t.to;
    setTabs((prev) => (prev.find((p) => p.id === id) ? prev : [...prev, { ...t, id }]));
    setActiveId(id);
  }, []);
  const close = useCallback(
    (id: string) => {
      setTabs((prev) => {
        const idx = prev.findIndex((p) => p.id === id);
        const next = prev.filter((p) => p.id !== id);
        if (activeId === id) {
          const fallback = next[idx] ?? next[idx - 1] ?? next[0] ?? null;
          setActiveId(fallback?.id ?? null);
        }
        return next;
      });
    },
    [activeId],
  );
  const activate = useCallback((id: string) => setActiveId(id), []);
  const pin = useCallback((id: string, pinned: boolean) => {
    setTabs((prev) => prev.map((t) => (t.id === id ? { ...t, pinned } : t)));
  }, []);
  const reorder = useCallback((from: number, to: number) => {
    setTabs((prev) => {
      const next = prev.slice();
      const [m] = next.splice(from, 1);
      next.splice(to, 0, m);
      return next;
    });
  }, []);
  const closeAll = useCallback(() => {
    setTabs((prev) => prev.filter((t) => t.pinned));
    setActiveId((cur) => tabs.find((t) => t.id === cur && t.pinned)?.id ?? null);
  }, [tabs]);
  const closeOthers = useCallback((id: string) => {
    setTabs((prev) => prev.filter((t) => t.id === id || t.pinned));
    setActiveId(id);
  }, []);

  const value = useMemo(
    () => ({ tabs, activeId, open, close, activate, pin, reorder, closeAll, closeOthers }),
    [tabs, activeId, open, close, activate, pin, reorder, closeAll, closeOthers],
  );
  return <TabsContext.Provider value={value}>{children}</TabsContext.Provider>;
}

export function useWorkspaceTabs() {
  const c = useContext(TabsContext);
  if (!c) throw new Error("useWorkspaceTabs must be used inside <WorkspaceTabsProvider>");
  return c;
}
