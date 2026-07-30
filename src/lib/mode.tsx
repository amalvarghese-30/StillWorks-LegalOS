import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type ProductivityMode = "default" | "compact" | "focus" | "zen";

type Ctx = {
  mode: ProductivityMode;
  setMode: (m: ProductivityMode) => void;
  cycle: () => void;
};

const KEY = "sw.mode";
const ModeCtx = createContext<Ctx | null>(null);
const ORDER: ProductivityMode[] = ["default", "compact", "focus", "zen"];

export function ModeProvider({ children }: { children: ReactNode }) {
  const [mode, setModeState] = useState<ProductivityMode>("default");

  useEffect(() => {
    try {
      const s = localStorage.getItem(KEY) as ProductivityMode | null;
      if (s && ORDER.includes(s)) setModeState(s);
    } catch { }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, mode);
    } catch { }
    if (typeof document !== "undefined") {
      const root = document.documentElement;
      ORDER.forEach((m) => root.classList.remove(`mode-${m}`));
      root.classList.add(`mode-${mode}`);
    }
  }, [mode]);

  const setMode = useCallback((m: ProductivityMode) => {
    setModeState(m);
  }, []);

  const cycle = useCallback(() => {
    setModeState((m) => {
      const currentIndex = ORDER.indexOf(m);
      const nextIndex = (currentIndex + 1) % ORDER.length;
      return ORDER[nextIndex]!;
    });
  }, []);

  const value = useMemo(() => ({ mode, setMode, cycle }), [mode, setMode, cycle]);
  return <ModeCtx.Provider value={value}>{children}</ModeCtx.Provider>;
}

export function useMode() {
  const c = useContext(ModeCtx);
  if (!c) throw new Error("useMode must be used inside <ModeProvider>");
  return c;
}