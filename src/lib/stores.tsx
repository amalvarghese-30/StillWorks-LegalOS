import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type EntityRef = {
  id: string;
  type: "case" | "client" | "document" | "task" | "employee" | "report" | "ticket";
  title: string;
  to: string;
  meta?: string;
};

type FavCtx = {
  favorites: EntityRef[];
  recent: EntityRef[];
  isFav: (id: string) => boolean;
  toggleFav: (e: EntityRef) => void;
  pushRecent: (e: EntityRef) => void;
  clearRecent: () => void;
};

const KEY_FAV = "sw.favorites.v1";
const KEY_RECENT = "sw.recent.v1";

const Ctx = createContext<FavCtx | null>(null);

export function StoresProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavs] = useState<EntityRef[]>([]);
  const [recent, setRecent] = useState<EntityRef[]>([]);

  useEffect(() => {
    try {
      const f = localStorage.getItem(KEY_FAV);
      if (f) setFavs(JSON.parse(f));
      const r = localStorage.getItem(KEY_RECENT);
      if (r) setRecent(JSON.parse(r));
    } catch {}
  }, []);
  useEffect(() => {
    try {
      localStorage.setItem(KEY_FAV, JSON.stringify(favorites));
    } catch {}
  }, [favorites]);
  useEffect(() => {
    try {
      localStorage.setItem(KEY_RECENT, JSON.stringify(recent));
    } catch {}
  }, [recent]);

  const isFav = useCallback((id: string) => favorites.some((f) => f.id === id), [favorites]);
  const toggleFav = useCallback((e: EntityRef) => {
    setFavs((prev) =>
      prev.some((p) => p.id === e.id) ? prev.filter((p) => p.id !== e.id) : [e, ...prev],
    );
  }, []);
  const pushRecent = useCallback((e: EntityRef) => {
    setRecent((prev) => [e, ...prev.filter((p) => p.id !== e.id)].slice(0, 30));
  }, []);
  const clearRecent = useCallback(() => setRecent([]), []);

  const value = useMemo(
    () => ({ favorites, recent, isFav, toggleFav, pushRecent, clearRecent }),
    [favorites, recent, isFav, toggleFav, pushRecent, clearRecent],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStores() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useStores must be used inside <StoresProvider>");
  return c;
}
