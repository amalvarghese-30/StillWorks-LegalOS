import { Link } from "react-router-dom";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { ExternalLink, PanelRight, Star } from "lucide-react";
import { Avatar, Badge, Btn } from "./page";
import { CollabAvatars, LastUpdated } from "./collab";
import { useDock } from "../lib/dock";

export type EntityRef = {
  id: string;
  kind: "case" | "client" | "employee" | "task" | "document" | "ticket";
  title: string;
  to: string;
  status?: string;
  owner?: string;
  tone?: "primary" | "success" | "warning" | "danger" | "info" | "neutral";
  meta?: string;
};

export function HoverPreview({
  entity,
  children,
  delay = 350,
}: {
  entity: EntityRef;
  children: ReactNode;
  delay?: number;
}) {
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const anchor = useRef<HTMLSpanElement>(null);

  const show = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const r = anchor.current?.getBoundingClientRect();
      if (r) setPos({ x: r.left, y: r.bottom + 6 });
      setOpen(true);
    }, delay);
  };
  const hide = () => {
    if (timer.current) clearTimeout(timer.current);
    setOpen(false);
  };
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <>
      <span
        ref={anchor}
        onMouseEnter={show}
        onMouseLeave={hide}
        onFocus={show}
        onBlur={hide}
        className="inline"
      >
        {children}
      </span>
      {open &&
        pos &&
        typeof document !== "undefined" &&
        createPortal(
          <PreviewCard
            entity={entity}
            x={pos.x}
            y={pos.y}
            onLeave={hide}
            onEnter={() => {
              if (timer.current) clearTimeout(timer.current);
            }}
          />,
          document.body,
        )}
    </>
  );
}

function PreviewCard({
  entity,
  x,
  y,
  onLeave,
  onEnter,
}: {
  entity: EntityRef;
  x: number;
  y: number;
  onLeave: () => void;
  onEnter: () => void;
}) {
  const dock = useDock();
  const maxX = Math.min(x, (typeof window !== "undefined" ? window.innerWidth : 1200) - 340);
  return (
    <div
      onMouseEnter={onEnter}
      onMouseLeave={onLeave}
      style={{ position: "fixed", left: Math.max(8, maxX), top: y, zIndex: 60, width: 320 }}
      className="rounded-lg border border-border bg-popover shadow-lg"
    >
      <div className="flex items-start gap-2 border-b border-border px-3 py-2.5">
        <Avatar name={entity.title} size={28} />
        <div className="min-w-0 flex-1">
          <div className="truncate text-[13px] font-semibold">{entity.title}</div>
          <div className="mt-0.5 flex items-center gap-1.5">
            <span className="font-mono text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground">
              {entity.kind}
            </span>
            {entity.meta && (
              <span className="font-mono text-[10.5px] text-muted-foreground">· {entity.meta}</span>
            )}
            {entity.status && <Badge tone={entity.tone ?? "neutral"}>{entity.status}</Badge>}
          </div>
        </div>
      </div>
      <div className="space-y-2 px-3 py-2.5 text-[12px]">
        {entity.owner && <Row label="Owner" value={entity.owner} />}
        <Row
          label="Collaborators"
          value={<CollabAvatars entityId={entity.id} size={20} max={5} />}
        />
        <div>
          <div className="mb-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            Recent activity
          </div>
          <ul className="space-y-1 text-[11.5px] text-muted-foreground">
            <li>
              · <LastUpdated entityId={entity.id} prefix="Edited" />
            </li>
            <li>· 2 comments added today</li>
            <li>
              · Status set to <span className="text-foreground">{entity.status ?? "Active"}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="flex items-center gap-1 border-t border-border p-2">
        <Btn variant="ghost" size="sm">
          <Star className="h-3 w-3" />
        </Btn>
        <Btn variant="ghost" size="sm" onClick={() => dock.open("preview")}>
          <PanelRight className="h-3 w-3" /> Preview
        </Btn>
        <Link
          to={entity.to}
          className="ml-auto inline-flex h-7 items-center gap-1 rounded-md border border-border bg-surface px-2 text-[11.5px] font-medium text-foreground hover:bg-accent"
        >
          Open <ExternalLink className="h-3 w-3" />
        </Link>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
        {label}
      </span>
      <span className="min-w-0 flex-1 truncate text-right text-[12px] text-foreground">
        {value}
      </span>
    </div>
  );
}

/** Convenience: an entity link with built-in hover preview. */
export function EntityLink({
  entity,
  children,
  className,
}: {
  entity: EntityRef;
  children: ReactNode;
  className?: string;
}) {
  return (
    <HoverPreview entity={entity}>
      <Link
        to={entity.to}
        className={className ?? "font-medium text-foreground hover:text-primary hover:underline"}
      >
        {children}
      </Link>
    </HoverPreview>
  );
}
