import { Link, useLocation } from "react-router-dom";
import { Pin, PinOff, X } from "lucide-react";
import { useEffect } from "react";
import { useWorkspaceTabs } from "@/lib/workspace-tabs";

export function WorkspaceTabBar() {
  const { tabs, activeId, close, activate, pin } = useWorkspaceTabs();
  const pathname = useLocation().pathname;

  useEffect(() => {
    const t = tabs.find((tt) => tt.to === pathname);
    if (t && t.id !== activeId) activate(t.id);
  }, [pathname, tabs, activeId, activate]);

  if (tabs.length === 0) return null;
  const sorted = [...tabs].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));

  return (
    <div
      data-workspace-tabs
      className="flex h-9 shrink-0 items-center gap-0.5 overflow-x-auto border-b border-border bg-surface px-2"
    >
      {sorted.map((t) => {
        const isActive = t.id === activeId || pathname === t.to;
        return (
          <div
            key={t.id}
            className={`group flex h-8 max-w-[220px] shrink-0 items-center gap-1.5 rounded-t-md border border-b-0 px-2 text-[12px] transition-colors ${
              isActive
                ? "border-border bg-background text-foreground"
                : "border-transparent text-muted-foreground hover:bg-surface-2 hover:text-foreground"
            }`}
            onAuxClick={(e) => {
              if (e.button === 1) {
                e.preventDefault();
                close(t.id);
              }
            }}
          >
            <Link
              to={t.to}
              onClick={() => activate(t.id)}
              className="flex min-w-0 items-center gap-1.5"
            >
              {t.pinned && <Pin className="h-2.5 w-2.5 text-primary" />}
              <span className="truncate">{t.title}</span>
            </Link>
            <button
              className="ml-0.5 rounded p-0.5 opacity-0 hover:bg-surface-2 hover:text-foreground group-hover:opacity-100"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                pin(t.id, !t.pinned);
              }}
              aria-label={t.pinned ? "Unpin" : "Pin"}
              title={t.pinned ? "Unpin tab" : "Pin tab"}
            >
              {t.pinned ? <PinOff className="h-2.5 w-2.5" /> : <Pin className="h-2.5 w-2.5" />}
            </button>
            <button
              className="rounded p-0.5 opacity-0 hover:bg-surface-2 hover:text-foreground group-hover:opacity-100"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                close(t.id);
              }}
              aria-label="Close tab"
            >
              <X className="h-2.5 w-2.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
