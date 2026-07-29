import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Bell,
  MessageSquare,
  CheckSquare,
  FileText,
  Shield,
  Server,
  HardDrive,
  LifeBuoy,
  X,
  Briefcase,
  Layers,
} from "lucide-react";
import { useNotif, type NotifKind, type NotifEvent } from "../lib/presence";

const ICON: Record<NotifKind, typeof Bell> = {
  task: CheckSquare,
  case: Briefcase,
  chat: MessageSquare,
  approval: FileText,
  security: Shield,
  storage: HardDrive,
  system: Server,
  support: LifeBuoy,
};

const TONE: Record<NotifKind, string> = {
  task: "text-primary",
  case: "text-primary",
  chat: "text-primary",
  approval: "text-warning",
  security: "text-destructive",
  storage: "text-info",
  system: "text-muted-foreground",
  support: "text-warning",
};

type Severity = "info" | "success" | "warning" | "error" | "security";

const SEVERITY: Record<NotifKind, Severity> = {
  task: "info",
  case: "info",
  chat: "info",
  storage: "info",
  system: "info",
  approval: "warning",
  support: "warning",
  security: "security",
};

const DURATION: Record<Severity, number | null> = {
  info: 5000,
  success: 4000,
  warning: 6000,
  error: null, // sticky
  security: null, // sticky (longer / until dismissed)
};

// Suppress non-critical toasts when user is already on the relevant surface.
const ROUTE_FOR: Record<NotifKind, string[]> = {
  chat: ["/chat"],
  task: ["/tasks"],
  case: ["/cases"],
  approval: ["/approvals"],
  storage: ["/documents", "/storage"],
  system: ["/activity"],
  support: ["/tickets"],
  security: [], // never suppress
};

const GROUP_LABEL: Record<NotifKind, (n: number) => string> = {
  chat: (n) => `${n} new messages`,
  task: (n) => `${n} task updates`,
  case: (n) => `${n} case updates`,
  approval: (n) => `${n} approvals pending`,
  storage: (n) => `${n} documents uploaded`,
  security: (n) => `${n} security alerts`,
  system: (n) => `${n} system updates`,
  support: (n) => `${n} ticket updates`,
};

type ActiveToast = {
  id: string;
  kind: NotifKind;
  title: string;
  body?: string;
  to?: string;
  severity: Severity;
  count: number; // 1 = single, >1 = grouped
};

const GROUP_WINDOW_MS = 5000;

export function ToastNotifications() {
  const { events, clear } = useNotif();
  const pathname = useLocation().pathname;
  const pathnameRef = useRef(pathname);
  pathnameRef.current = pathname;

  const [active, setActive] = useState<ActiveToast | null>(null);
  const [dragX, setDragX] = useState(0);
  const activeRef = useRef<ActiveToast | null>(null);
  activeRef.current = active;

  const seenRef = useRef<Set<string>>(new Set());
  const queueRef = useRef<NotifEvent[]>([]);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverRef = useRef(false);
  const activeShownAtRef = useRef(0);
  const touchStartRef = useRef<number | null>(null);

  function shouldSuppress(kind: NotifKind): boolean {
    if (SEVERITY[kind] === "security" || SEVERITY[kind] === "error") return false;
    const routes = ROUTE_FOR[kind] ?? [];
    return routes.some((r) => pathnameRef.current === r || pathnameRef.current.startsWith(r + "/"));
  }

  function clearTimer() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }

  function scheduleDismiss(sev: Severity) {
    clearTimer();
    const dur = DURATION[sev];
    if (dur == null) return;
    timerRef.current = setTimeout(() => {
      if (hoverRef.current) {
        scheduleDismiss(sev);
        return;
      }
      dismissActive();
    }, dur);
  }

  function dismissActive() {
    clearTimer();
    setActive(null);
    setDragX(0);
    // Give exit tick, then pump queue.
    setTimeout(pumpQueue, 60);
  }

  function pumpQueue() {
    if (activeRef.current) return;
    const q = queueRef.current;
    if (q.length === 0) return;

    // Grouping: if multiple pending arrived within window, collapse.
    if (q.length > 1) {
      const kinds = new Set(q.map((e) => e.kind));
      const total = q.length;
      const worst: Severity = q.reduce<Severity>((acc, e) => {
        const s = SEVERITY[e.kind];
        const rank = (x: Severity) =>
          ({ info: 0, success: 0, warning: 1, error: 2, security: 3 })[x];
        return rank(s) > rank(acc) ? s : acc;
      }, "info");

      let title: string;
      let kind: NotifKind;
      let to: string | undefined;
      if (kinds.size === 1) {
        kind = q[0]!.kind;
        title = GROUP_LABEL[kind](total);
        to = q[0]!.to;
      } else {
        kind = "system";
        title = `${total} new notifications`;
        to = "/notifications";
      }
      queueRef.current = [];
      show({
        id: `grp-${Date.now()}`,
        kind,
        title,
        body: undefined,
        to,
        severity: worst,
        count: total,
      });
      return;
    }

    // Single pending
    const ev = q.shift()!;
    show({
      id: ev.id,
      kind: ev.kind,
      title: ev.title,
      body: ev.body,
      to: ev.to,
      severity: SEVERITY[ev.kind],
      count: 1,
    });
  }

  function show(t: ActiveToast) {
    setActive(t);
    setDragX(0);
    activeShownAtRef.current = Date.now();
    scheduleDismiss(t.severity);
  }

  // Ingest new events.
  useEffect(() => {
    if (events.length === 0) return;
    const seen = seenRef.current;
    // Events arrive newest-first; process oldest→newest to preserve order.
    const fresh = events.filter((e) => !seen.has(e.id)).reverse();
    if (fresh.length === 0) return;
    for (const e of fresh) seen.add(e.id);

    const eligible = fresh.filter((e) => !shouldSuppress(e.kind));
    if (eligible.length === 0) return;

    for (const e of eligible) {
      const sev = SEVERITY[e.kind];
      const isCritical = sev === "security" || sev === "error";

      if (isCritical) {
        // Preempt current toast.
        if (activeRef.current) {
          // Push current back only if it wasn't itself critical.
          if (activeRef.current.severity !== "security" && activeRef.current.severity !== "error") {
            // drop it — user can see it in the inbox
          }
        }
        clearTimer();
        show({
          id: e.id,
          kind: e.kind,
          title: e.title,
          body: e.body,
          to: e.to,
          severity: sev,
          count: 1,
        });
        continue;
      }

      // Queue for normal events.
      const withinWindow =
        activeRef.current != null && Date.now() - activeShownAtRef.current <= GROUP_WINDOW_MS;

      if (activeRef.current || withinWindow) {
        queueRef.current.push(e);
      } else {
        show({
          id: e.id,
          kind: e.kind,
          title: e.title,
          body: e.body,
          to: e.to,
          severity: sev,
          count: 1,
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [events]);

  // If suppression route changes and active toast targets it, dismiss silently.
  useEffect(() => {
    const a = activeRef.current;
    if (a && shouldSuppress(a.kind)) dismissActive();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useEffect(() => () => clearTimer(), []);

  if (!active) return null;

  const Icon = ICON[active.kind];

  function handleDismiss() {
    if (active) clear(active.id);
    dismissActive();
  }

  function onTouchStart(e: React.TouchEvent) {
    touchStartRef.current = e.touches[0]!.clientX;
  }
  function onTouchMove(e: React.TouchEvent) {
    if (touchStartRef.current == null) return;
    const dx = e.touches[0]!.clientX - touchStartRef.current;
    setDragX(dx);
  }
  function onTouchEnd() {
    if (Math.abs(dragX) > 80) {
      handleDismiss();
    } else {
      setDragX(0);
    }
    touchStartRef.current = null;
  }

  const inner = (
    <div
      className="pointer-events-auto flex items-start gap-2.5 rounded-lg border border-border bg-popover p-3 shadow-lg transition-transform"
      style={{
        transform: dragX ? `translateX(${dragX}px)` : undefined,
        opacity: dragX ? Math.max(0.3, 1 - Math.abs(dragX) / 200) : 1,
      }}
      onMouseEnter={() => {
        hoverRef.current = true;
      }}
      onMouseLeave={() => {
        hoverRef.current = false;
        scheduleDismiss(active.severity);
      }}
      onTouchStart={onTouchStart}
      onTouchMove={onTouchMove}
      onTouchEnd={onTouchEnd}
    >
      <span
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-surface-2 ${TONE[active.kind]}`}
      >
        {active.count > 1 ? <Layers className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-1.5">
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            {active.count > 1 ? "Summary" : active.kind}
          </span>
          {active.severity === "security" && (
            <span className="rounded bg-destructive/15 px-1 py-px text-[9.5px] font-semibold uppercase tracking-[0.06em] text-destructive">
              Critical
            </span>
          )}
          <span className="ml-auto text-[10.5px] text-muted-foreground">now</span>
        </div>
        <div className="mt-0.5 text-[12.5px] font-semibold text-foreground">{active.title}</div>
        {active.body && active.count === 1 && (
          <div className="mt-0.5 text-[11.5px] text-muted-foreground">{active.body}</div>
        )}
      </div>
      <button
        onClick={(evt) => {
          evt.preventDefault();
          evt.stopPropagation();
          handleDismiss();
        }}
        className="text-muted-foreground hover:text-foreground"
        aria-label="Dismiss"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );

  return (
    <div className="pointer-events-none fixed right-3 z-50 flex w-[320px] max-w-[calc(100vw-1.5rem)] flex-col gap-2 top-14 bottom-auto md:top-14 max-md:top-auto max-md:bottom-[calc(env(safe-area-inset-bottom,0px)+9.5rem)]">
      {active.to ? (
        <Link to={active.to} className="block" onClick={() => dismissActive()}>
          {inner}
        </Link>
      ) : (
        <div>{inner}</div>
      )}
    </div>
  );
}
