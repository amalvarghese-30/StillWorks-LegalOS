import { useState, type ReactNode } from "react";
import { MoreHorizontal, Plus } from "lucide-react";
import { Badge } from "./page";

export type KanbanCard = {
  id: string;
  title: string;
  meta?: string;
  assignee?: string;
  priority?: "low" | "med" | "high" | "urgent";
  tags?: string[];
  extra?: ReactNode;
};

export type KanbanColumn = {
  key: string;
  title: string;
  wip?: number;
  tone?: "neutral" | "primary" | "warning" | "success" | "danger" | "info";
};

export function Kanban({
  columns,
  cards,
  onMove,
  onCardClick,
}: {
  columns: KanbanColumn[];
  cards: Record<string, KanbanCard[]>;
  onMove: (cardId: string, fromCol: string, toCol: string) => void;
  onCardClick?: (card: KanbanCard) => void;
}) {
  const [dragging, setDragging] = useState<{ id: string; from: string } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});

  return (
    <div className="flex h-full min-h-0 gap-3 overflow-x-auto p-4">
      {columns.map((col) => {
        const items = cards[col.key] ?? [];
        const isOver = over === col.key;
        const isCollapsed = collapsed[col.key];
        const overLimit = col.wip != null && items.length > col.wip;
        return (
          <div
            key={col.key}
            className={`flex ${isCollapsed ? "w-10" : "w-[300px]"} shrink-0 flex-col rounded-lg border transition-colors ${
              isOver ? "border-primary/60 bg-primary/5" : "border-border bg-surface"
            }`}
            onDragOver={(e) => {
              e.preventDefault();
              setOver(col.key);
            }}
            onDragLeave={() => setOver((o) => (o === col.key ? null : o))}
            onDrop={(e) => {
              e.preventDefault();
              setOver(null);
              if (dragging && dragging.from !== col.key)
                onMove(dragging.id, dragging.from, col.key);
              setDragging(null);
            }}
          >
            <button
              onClick={() => setCollapsed((c) => ({ ...c, [col.key]: !isCollapsed }))}
              className="flex h-9 items-center justify-between gap-2 border-b border-border px-2.5 text-left"
            >
              {isCollapsed ? (
                <span className="mx-auto rotate-180 [writing-mode:vertical-lr] text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {col.title} · {items.length}
                </span>
              ) : (
                <>
                  <span className="flex items-center gap-1.5">
                    <span
                      className={`h-1.5 w-1.5 rounded-full bg-${col.tone ?? "muted-foreground"}`}
                    />
                    <span className="text-[12.5px] font-semibold">{col.title}</span>
                    <span
                      className={`ml-1 rounded px-1.5 py-0.5 font-mono text-[10.5px] ${overLimit ? "bg-warning/20 text-warning" : "bg-surface-2 text-muted-foreground"}`}
                    >
                      {items.length}
                      {col.wip != null && `/${col.wip}`}
                    </span>
                  </span>
                  <span className="flex items-center gap-0.5 text-muted-foreground">
                    <button
                      className="rounded p-1 hover:bg-surface-2 hover:text-foreground"
                      aria-label="Add"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                    <button
                      className="rounded p-1 hover:bg-surface-2 hover:text-foreground"
                      aria-label="More"
                    >
                      <MoreHorizontal className="h-3.5 w-3.5" />
                    </button>
                  </span>
                </>
              )}
            </button>
            {!isCollapsed && (
              <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto p-1.5">
                {items.map((c) => (
                  <article
                    key={c.id}
                    draggable
                    onDragStart={() => setDragging({ id: c.id, from: col.key })}
                    onDragEnd={() => setDragging(null)}
                    onClick={() => onCardClick?.(c)}
                    className="cursor-grab rounded-md border border-border bg-background p-2.5 text-[12.5px] shadow-sm transition-colors hover:border-border-strong active:cursor-grabbing"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        {c.meta && (
                          <div className="font-mono text-[10.5px] text-muted-foreground">
                            {c.meta}
                          </div>
                        )}
                        <div className="mt-0.5 font-medium leading-snug">{c.title}</div>
                      </div>
                      {c.priority && (
                        <Badge
                          tone={
                            c.priority === "urgent"
                              ? "danger"
                              : c.priority === "high"
                                ? "warning"
                                : c.priority === "med"
                                  ? "info"
                                  : "neutral"
                          }
                        >
                          {c.priority}
                        </Badge>
                      )}
                    </div>
                    {c.tags && c.tags.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1">
                        {c.tags.map((t) => (
                          <span
                            key={t}
                            className="rounded bg-surface-2 px-1.5 py-0.5 text-[10.5px] text-muted-foreground"
                          >
                            {t}
                          </span>
                        ))}
                      </div>
                    )}
                    <div className="mt-2 flex items-center justify-between">
                      {c.assignee && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/20 text-[9.5px] font-semibold text-primary">
                          {c.assignee
                            .split(" ")
                            .map((s) => s[0])
                            .slice(0, 2)
                            .join("")}
                        </span>
                      )}
                      {c.extra}
                    </div>
                  </article>
                ))}
                {items.length === 0 && (
                  <div className="px-2 py-6 text-center text-[11.5px] text-muted-foreground">
                    Drop cards here
                  </div>
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
