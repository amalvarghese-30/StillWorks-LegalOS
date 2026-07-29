import { useEffect, useRef, useState, type ReactNode } from "react";
import { Eye, Edit3, Lock, Radio, RefreshCcw, UserCheck } from "lucide-react";
import { Avatar, Btn } from "./page";
import { usePresenceFor, relativeTime, type PresenceUser } from "../lib/presence";

const statusDot: Record<PresenceUser["status"], string> = {
  online: "bg-success",
  busy: "bg-warning",
  away: "bg-muted-foreground",
  offline: "bg-border-strong",
};

export function CollabAvatars({
  entityId,
  size = 22,
  max = 4,
}: {
  entityId: string;
  size?: number;
  max?: number;
}) {
  const p = usePresenceFor(entityId);
  const list = p.editor ? [p.editor, ...p.viewers.filter((v) => v.id !== p.editor!.id)] : p.viewers;
  const shown = list.slice(0, max);
  const rest = list.length - shown.length;
  return (
    <div className="flex items-center">
      {shown.map((u, i) => {
        const isEditor = p.editor?.id === u.id;
        return (
          <span
            key={u.id + i}
            title={
              isEditor
                ? `${u.name} is editing · since ${relativeTime(p.editingSince)}`
                : `${u.name} is viewing · ${u.role}`
            }
            className={`relative -ml-1.5 first:ml-0 rounded-full ring-2 ring-background ${isEditor ? "outline outline-2 outline-warning/70 outline-offset-[-2px]" : ""}`}
          >
            <Avatar name={u.name} size={size} />
            <span
              className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-background ${statusDot[u.status]}`}
            />
          </span>
        );
      })}
      {rest > 0 && (
        <span className="-ml-1.5 inline-flex h-[22px] min-w-[22px] items-center justify-center rounded-full bg-surface-2 px-1 text-[10px] font-semibold text-muted-foreground ring-2 ring-background">
          +{rest}
        </span>
      )}
    </div>
  );
}

export function CollabBadge({ entityId }: { entityId: string }) {
  const p = usePresenceFor(entityId);
  return (
    <span
      className="inline-flex h-5 items-center gap-1 rounded border border-border bg-surface px-1.5 text-[10.5px] font-medium text-muted-foreground"
      title="Live collaborators"
    >
      <Eye className="h-3 w-3" /> {p.viewers.length}
      {p.editor && (
        <>
          <span className="mx-0.5 opacity-40">·</span>
          <Edit3 className="h-3 w-3 text-warning" /> {1}
        </>
      )}
    </span>
  );
}

export function LastUpdated({
  entityId,
  prefix = "Updated",
}: {
  entityId: string;
  prefix?: string;
}) {
  const p = usePresenceFor(entityId);
  const [, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((x) => x + 1), 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="text-[11.5px] text-muted-foreground">
      {prefix} {relativeTime(p.lastUpdatedAt)} by{" "}
      <span className="font-medium text-foreground">{p.lastUpdatedBy.name}</span>
    </span>
  );
}

export function RecordLockBanner({ entityId }: { entityId: string }) {
  const p = usePresenceFor(entityId);
  if (!p.editor || !p.locked) return null;
  return (
    <div className="mx-6 mt-3 flex items-center gap-3 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-[12.5px]">
      <Lock className="h-3.5 w-3.5 text-warning" />
      <div className="min-w-0 flex-1">
        <span className="font-semibold text-foreground">Locked by {p.editor.name}</span>
        <span className="text-muted-foreground">
          {" "}
          · Editing since{" "}
          {new Date(p.editingSince).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
        </span>
      </div>
      <Btn variant="ghost" size="sm">
        Open read only
      </Btn>
      <Btn variant="ghost" size="sm">
        <UserCheck className="h-3 w-3" />
        Request control
      </Btn>
      <Btn variant="default" size="sm">
        Release lock
      </Btn>
    </div>
  );
}

export function LivePulse({ tone = "success" }: { tone?: "success" | "primary" | "warning" }) {
  const map = {
    success: "bg-success",
    primary: "bg-primary",
    warning: "bg-warning",
  }[tone];
  return (
    <span className="relative inline-flex h-2 w-2">
      <span
        className={`absolute inline-flex h-full w-full animate-ping rounded-full ${map} opacity-60`}
      />
      <span className={`relative inline-flex h-2 w-2 rounded-full ${map}`} />
    </span>
  );
}

export function LiveBadge({ label = "LIVE" }: { label?: string }) {
  return (
    <span className="inline-flex h-5 items-center gap-1 rounded border border-success/30 bg-success/10 px-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-success">
      <LivePulse />
      {label}
    </span>
  );
}

/** Fake collaborative cursors drifting inside a container. */
export function LiveCursors({ names = ["Sarah", "Amal"] }: { names?: string[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      setBox({ w: el.offsetWidth, h: el.offsetHeight });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 overflow-hidden">
      {names.map((n, i) => (
        <FakeCursor key={n} name={n} idx={i} w={box.w} h={box.h} />
      ))}
    </div>
  );
}

function FakeCursor({ name, idx, w, h }: { name: string; idx: number; w: number; h: number }) {
  const [pos, setPos] = useState({ x: 40 + idx * 80, y: 40 });
  useEffect(() => {
    if (w === 0 || h === 0) return;
    let raf = 0;
    const start = performance.now();
    const loop = (t: number) => {
      const dt = (t - start) / 1000;
      const x = ((Math.sin(dt * 0.4 + idx) + 1) / 2) * Math.max(60, w - 80) + 20;
      const y = ((Math.cos(dt * 0.3 + idx * 1.3) + 1) / 2) * Math.max(40, h - 60) + 20;
      setPos({ x, y });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [w, h, idx]);
  const tones = ["text-chart-1", "text-chart-2", "text-chart-3"];
  return (
    <div
      className="absolute -translate-x-1 -translate-y-1 transition-transform duration-[80ms]"
      style={{ transform: `translate3d(${pos.x}px, ${pos.y}px, 0)` }}
    >
      <svg width="14" height="14" viewBox="0 0 14 14" className={tones[idx % tones.length]}>
        <path d="M1 1 L13 6 L6 8 L4 13 Z" fill="currentColor" />
      </svg>
      <span className="ml-1 mt-0.5 inline-block rounded-sm bg-foreground px-1 text-[9.5px] font-semibold text-background">
        {name}
      </span>
    </div>
  );
}

export function CollabProvider({ children }: { children: ReactNode }) {
  // Reserved for future imperative APIs. Presence itself is in lib/presence.
  return <>{children}</>;
}

export function LiveTick({
  children,
  interval = 5000,
}: {
  children: (n: number) => ReactNode;
  interval?: number;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setN((x) => x + 1), interval);
    return () => clearInterval(id);
  }, [interval]);
  return <>{children(n)}</>;
}

export function SyncPill() {
  const [ts, setTs] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setTs(new Date()), 10_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-muted-foreground">
      <RefreshCcw className="h-3 w-3" />
      Synced {ts.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
    </span>
  );
}

export function BroadcastDot() {
  return (
    <span className="inline-flex items-center gap-1 text-[11px] text-success">
      <Radio className="h-3 w-3" /> Realtime
    </span>
  );
}
