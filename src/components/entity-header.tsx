import type { ReactNode } from "react";
import { Bell, MoreHorizontal, Printer, Share2, Star } from "lucide-react";
import { Avatar, Badge, Btn, PageHeader, Tabs } from "./page";
import { CollabAvatars, CollabBadge, LastUpdated, LiveBadge, RecordLockBanner } from "./collab";

export type EntityTag = {
  label: string;
  tone?: "neutral" | "primary" | "success" | "warning" | "danger" | "info";
};

export function EntityHeader({
  entityId,
  kind,
  code,
  title,
  status,
  statusTone = "neutral",
  priority,
  priorityTone,
  department,
  tags = [],
  description,
  breadcrumbs,
  tabs,
  actions,
  showCollab = true,
  showLock = true,
  extra,
}: {
  entityId: string;
  kind: string;
  code?: string;
  title: string;
  status?: string;
  statusTone?: "neutral" | "primary" | "success" | "warning" | "danger" | "info";
  priority?: string;
  priorityTone?: "neutral" | "primary" | "success" | "warning" | "danger" | "info";
  department?: string;
  tags?: EntityTag[];
  description?: string;
  breadcrumbs?: { label: string; to?: string }[];
  tabs?: { key: string; label: string; count?: number }[];
  actions?: ReactNode;
  showCollab?: boolean;
  showLock?: boolean;
  extra?: ReactNode;
}) {
  return (
    <>
      <PageHeader
        breadcrumbs={breadcrumbs}
        title={title}
        meta={
          <>
            {code && <span className="font-mono text-[12px] text-muted-foreground">{code}</span>}
            {status && <Badge tone={statusTone}>{status}</Badge>}
            {priority && <Badge tone={priorityTone ?? "warning"}>{priority}</Badge>}
            {department && <Badge tone="info">{department}</Badge>}
            {tags.map((t) => (
              <Badge key={t.label} tone={t.tone ?? "neutral"}>
                {t.label}
              </Badge>
            ))}
            {showCollab && <CollabBadge entityId={entityId} />}
            <LiveBadge label={`${kind.toUpperCase()} LIVE`} />
          </>
        }
        description={description}
        actions={
          <>
            {showCollab && <CollabAvatars entityId={entityId} />}
            <Btn variant="default" size="sm">
              <Star className="h-3 w-3" />
              Favorite
            </Btn>
            <Btn variant="default" size="sm">
              <Bell className="h-3 w-3" />
              Follow
            </Btn>
            <Btn variant="default" size="sm">
              <Share2 className="h-3 w-3" />
              Share
            </Btn>
            <Btn variant="default" size="sm">
              <Printer className="h-3 w-3" />
              Print
            </Btn>
            {actions}
            <Btn variant="ghost" size="sm">
              <MoreHorizontal className="h-4 w-4" />
            </Btn>
          </>
        }
        tabs={tabs && <Tabs active={tabs[0]!.key} items={tabs} />}
      />
      {showLock && <RecordLockBanner entityId={entityId} />}
      <div className="flex items-center gap-3 border-b border-border bg-background px-6 py-1.5">
        <LastUpdated entityId={entityId} />
        {extra}
      </div>
    </>
  );
}

/** Compact avatar row used inside table rows or side panels. */
export function AssignedRow({ names, label = "Assigned" }: { names: string[]; label?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
        {label}
      </span>
      <div className="flex items-center">
        {names.slice(0, 3).map((n) => (
          <span key={n} className="-ml-1.5 first:ml-0 rounded-full ring-2 ring-background">
            <Avatar name={n} size={20} />
          </span>
        ))}
        {names.length > 3 && (
          <span className="-ml-1.5 inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-surface-2 px-1 text-[10px] font-semibold text-muted-foreground ring-2 ring-background">
            +{names.length - 3}
          </span>
        )}
      </div>
    </div>
  );
}
