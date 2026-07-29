import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type DockPanel = "chat" | "timeline" | "preview" | "activity" | null;

type Ctx = {
  panel: DockPanel;
  width: number;
  open: (p: Exclude<DockPanel, null>) => void;
  close: () => void;
  toggle: (p: Exclude<DockPanel, null>) => void;
  setWidth: (n: number) => void;
};

const KEY = "sw.dock.v1";
const DockCtx = createContext<Ctx | null>(null);

export function DockProvider({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<DockPanel>(null);
  const [width, setW] = useState<number>(360);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw);
        setPanel(p.panel ?? null);
        setW(p.width ?? 360);
      }
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ panel, width }));
    } catch {}
  }, [panel, width]);

  const open = useCallback((p: Exclude<DockPanel, null>) => setPanel(p), []);
  const close = useCallback(() => setPanel(null), []);
  const toggle = useCallback(
    (p: Exclude<DockPanel, null>) => setPanel((cur) => (cur === p ? null : p)),
    [],
  );
  const setWidth = useCallback((n: number) => setW(Math.max(280, Math.min(720, n))), []);

  const value = useMemo(
    () => ({ panel, width, open, close, toggle, setWidth }),
    [panel, width, open, close, toggle, setWidth],
  );
  return <DockCtx.Provider value={value}>{children}</DockCtx.Provider>;
}
export function useDock() {
  const c = useContext(DockCtx);
  if (!c) throw new Error("useDock must be used inside <DockProvider>");
  return c;
}
