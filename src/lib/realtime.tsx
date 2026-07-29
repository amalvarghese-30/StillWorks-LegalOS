import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/**
 * Frontend-only realtime simulation. Ready for Socket.IO drop-in later —
 * every consumer subscribes through hooks so wiring a real transport
 * changes only this file.
 */

export type SocketState = "connected" | "connecting" | "reconnecting" | "offline" | "disconnected";

export type TypingUser = { id: string; name: string; roomId: string; since: number };

type RealtimeCtx = {
  state: SocketState;
  latencyMs: number;
  region: string;
  socketId: string;
  connectedAt: number;
  queued: number;
  disconnect: () => void;
  reconnect: () => void;
  goOffline: () => void;
  typingIn: (roomId: string) => TypingUser[];
  startTyping: (roomId: string, name: string) => void;
  stopTyping: (roomId: string) => void;
};

const Ctx = createContext<RealtimeCtx | null>(null);

const FAKE_TYPERS = [
  { id: "u-sarah", name: "Sarah Thomas" },
  { id: "u-rohan", name: "Rohan Mehta" },
  { id: "u-anika", name: "Anika Rao" },
];

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<SocketState>("connecting");
  const [latencyMs, setLatencyMs] = useState(48);
  const [connectedAt, setConnectedAt] = useState<number>(Date.now());
  const [queued, setQueued] = useState(0);
  const [typing, setTyping] = useState<TypingUser[]>([]);
  const socketId = useMemo(() => "sk_" + Math.random().toString(36).slice(2, 10), []);
  const region = "ap-south-1";

  // Connect → Connected on mount
  useEffect(() => {
    const t = setTimeout(() => {
      setState("connected");
      setConnectedAt(Date.now());
    }, 700);
    return () => clearTimeout(t);
  }, []);

  // Latency drift
  useEffect(() => {
    const id = setInterval(() => {
      setLatencyMs((v) => {
        const next = v + Math.round((Math.random() - 0.5) * 20);
        return Math.max(18, Math.min(220, next));
      });
    }, 3000);
    return () => clearInterval(id);
  }, []);

  // Browser online/offline
  useEffect(() => {
    if (typeof window === "undefined") return;
    const on = () => setState("connecting");
    const off = () => setState("offline");
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    if (!navigator.onLine) setState("offline");
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  // Recover from connecting/reconnecting
  useEffect(() => {
    if (state === "connecting" || state === "reconnecting") {
      const t = setTimeout(() => {
        setState("connected");
        setConnectedAt(Date.now());
        setQueued(0);
      }, 1200);
      return () => clearTimeout(t);
    }
    if (state === "offline") {
      // simulate outbound queue growing while offline
      const id = setInterval(() => setQueued((n) => n + 1), 4000);
      return () => clearInterval(id);
    }
  }, [state]);

  // Simulated typing bursts
  useEffect(() => {
    const id = setInterval(() => {
      const rooms = ["litigation-team", "CS-2041", "CS-2118", "dm-rohan"];
      const room = rooms[Math.floor(Math.random() * rooms.length)]!;
      const who = FAKE_TYPERS[Math.floor(Math.random() * FAKE_TYPERS.length)]!;
      const entry: TypingUser = { id: who.id, name: who.name, roomId: room, since: Date.now() };
      setTyping((prev) => [entry, ...prev.filter((t) => t.id !== who.id || t.roomId !== room)]);
      setTimeout(() => {
        setTyping((prev) => prev.filter((t) => !(t.id === who.id && t.roomId === room)));
      }, 3500);
    }, 4200);
    return () => clearInterval(id);
  }, []);

  const disconnect = useCallback(() => setState("disconnected"), []);
  const reconnect = useCallback(() => setState("reconnecting"), []);
  const goOffline = useCallback(() => setState("offline"), []);

  const typingIn = useCallback(
    (roomId: string) => typing.filter((t) => t.roomId === roomId),
    [typing],
  );
  const startTyping = useCallback((roomId: string, name: string) => {
    setTyping((prev) => [
      { id: "me", name, roomId, since: Date.now() },
      ...prev.filter((t) => t.id !== "me" || t.roomId !== roomId),
    ]);
  }, []);
  const stopTyping = useCallback((roomId: string) => {
    setTyping((prev) => prev.filter((t) => !(t.id === "me" && t.roomId === roomId)));
  }, []);

  const value: RealtimeCtx = {
    state,
    latencyMs,
    region,
    socketId,
    connectedAt,
    queued,
    disconnect,
    reconnect,
    goOffline,
    typingIn,
    startTyping,
    stopTyping,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useRealtime() {
  const c = useContext(Ctx);
  if (!c) {
    // [FUTURE] RealtimeProvider is not mounted — return safe no-op fallback.
    return {
      state: "connected" as const,
      latencyMs: 0,
      region: "local",
      socketId: "",
      connectedAt: Date.now(),
      queued: 0,
      disconnect: () => {},
      reconnect: () => {},
      goOffline: () => {},
      typingIn: () => [],
      startTyping: () => {},
      stopTyping: () => {},
    };
  }
  return c;
}

export function useTypingIn(roomId: string) {
  const { typingIn } = useRealtime();
  return typingIn(roomId);
}

/** Ticker to force a re-render every `ms`. Used by "Live" widgets. */
export function useLiveTick(ms = 5000) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => x + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
  return n;
}

/** Debounced "I am typing" emitter for chat composers. */
export function useTypingEmitter(roomId: string, name = "You") {
  const { startTyping, stopTyping } = useRealtime();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  return useCallback(
    (hasText: boolean) => {
      if (!hasText) {
        if (timer.current) clearTimeout(timer.current);
        stopTyping(roomId);
        return;
      }
      startTyping(roomId, name);
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => stopTyping(roomId), 1500);
    },
    [roomId, name, startTyping, stopTyping],
  );
}
