// Reusable enterprise-grade primitives.
// Design language, tokens, spacing, and typography match the existing app-shell / page.tsx.
import { useEffect, useRef, useState, type ReactNode, type ButtonHTMLAttributes } from "react";
import { Link } from "react-router-dom";
import {
  ChevronRight,
  X,
  Search,
  Filter,
  Plus,
  Trash2,
  Download,
  Upload,
  MoreHorizontal,
  Paperclip,
  FileText,
  FileImage,
  FileType2,
  History,
  Reply,
  Smile,
  AtSign,
  Pin,
  CheckCircle2,
  Circle,
  Clock,
  AlertTriangle,
  Info,
  ChevronDown,
  Keyboard,
  Eye,
  Edit3,
  Copy,
  Share2,
  Bold,
  Italic,
  List,
  ListOrdered,
  Link2,
  Code,
  Undo2,
  Redo2,
  GripVertical,
} from "lucide-react";
import { Avatar, Badge, Btn } from "./page";

/* ============================================================
   Breadcrumbs (sticky-safe, standalone)
   ============================================================ */
export function Breadcrumbs({ items }: { items: { label: string; to?: string }[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex items-center gap-1 text-[12px] text-muted-foreground"
    >
      {items.map((b, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="h-3 w-3 opacity-60" />}
          {b.to ? (
            <Link to={b.to} className="hover:text-foreground">
              {b.label}
            </Link>
          ) : (
            <span className="text-foreground">{b.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

/* ============================================================
   Empty state
   ============================================================ */
export function EmptyState({
  icon: Icon = Info,
  title,
  description,
  primary,
  secondary,
}: {
  icon?: any;
  title: string;
  description?: string;
  primary?: { label: string; onClick?: () => void };
  secondary?: { label: string; onClick?: () => void };
}) {
  return (
    <div className="flex min-h-[320px] w-full flex-col items-center justify-center px-6 py-12 text-center">
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-border bg-surface text-muted-foreground">
        <Icon className="h-7 w-7" />
      </div>
      <div className="text-[17px] font-semibold text-foreground">{title}</div>
      {description && (
        <p className="mt-2 max-w-sm text-[14px] text-muted-foreground leading-relaxed">
          {description}
        </p>
      )}
      {(primary || secondary) && (
        <div className="mt-4 flex items-center gap-2">
          {primary && (
            <Btn variant="primary" onClick={primary.onClick}>
              {primary.label}
            </Btn>
          )}
          {secondary && (
            <Btn variant="outline" onClick={secondary.onClick}>
              {secondary.label}
            </Btn>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================================
   Skeletons
   ============================================================ */
export function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded bg-surface-2 ${className}`} />;
}

export function SkeletonTable({ rows = 6, cols = 5 }: { rows?: number; cols?: number }) {
  return (
    <div className="w-full">
      <div
        className="grid gap-3 border-b border-border px-3 py-2"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {Array.from({ length: cols }).map((_, i) => (
          <Skeleton key={i} className="h-3 w-2/3" />
        ))}
      </div>
      {Array.from({ length: rows }).map((_, r) => (
        <div
          key={r}
          className="grid gap-3 border-b border-border/60 px-3 py-3"
          style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
        >
          {Array.from({ length: cols }).map((_, c) => (
            <Skeleton key={c} className="h-3.5" />
          ))}
        </div>
      ))}
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="surface-panel p-4">
      <Skeleton className="h-3 w-1/3" />
      <div className="mt-4 space-y-2">
        <Skeleton className="h-3 w-full" />
        <Skeleton className="h-3 w-5/6" />
        <Skeleton className="h-3 w-2/3" />
      </div>
    </div>
  );
}

/* ============================================================
   Status banner (system-wide)
   ============================================================ */
export function StatusBanner({
  tone = "warning",
  title,
  description,
  action,
  dismissible = true,
}: {
  tone?: "warning" | "danger" | "info";
  title: string;
  description?: string;
  action?: ReactNode;
  dismissible?: boolean;
}) {
  const [visible, setVisible] = useState(true);
  if (!visible) return null;
  const map = {
    warning: "bg-warning/10 border-warning/30 text-warning",
    danger: "bg-destructive/10 border-destructive/30 text-destructive",
    info: "bg-info/10 border-info/30 text-info",
  }[tone];
  return (
    <div className={`flex items-center gap-3 border-b px-5 py-2.5 text-[14px] ${map}`}>
      <AlertTriangle className="h-4 w-4 shrink-0" />
      <div className="min-w-0 flex-1">
        <span className="font-semibold">{title}</span>
        {description && <span className="ml-2 text-foreground/80">{description}</span>}
      </div>
      {action}
      {dismissible && (
        <button
          onClick={() => setVisible(false)}
          className="rounded p-0.5 opacity-70 hover:bg-black/10 hover:opacity-100"
          aria-label="Dismiss"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}

/* ============================================================
   Presence dot
   ============================================================ */
export function Presence({
  status = "online",
  lastSeen,
  showLabel = false,
}: {
  status?: "online" | "busy" | "away" | "offline";
  lastSeen?: string;
  showLabel?: boolean;
}) {
  const color = {
    online: "bg-success",
    busy: "bg-destructive",
    away: "bg-warning",
    offline: "bg-muted-foreground/50",
  }[status];
  const label = { online: "Online", busy: "Busy", away: "Away", offline: "Offline" }[status];
  return (
    <span className="inline-flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
      <span className={`h-1.5 w-1.5 rounded-full ${color}`} />
      {showLabel && (
        <span>
          {label}
          {lastSeen && status === "offline" ? ` · ${lastSeen}` : ""}
        </span>
      )}
    </span>
  );
}

/* ============================================================
   Workload bar
   ============================================================ */
export function WorkloadBar({
  allocated,
  capacity,
  compact = false,
}: {
  allocated: number;
  capacity: number;
  compact?: boolean;
}) {
  const pct = Math.min(100, Math.round((allocated / Math.max(1, capacity)) * 100));
  const tone = pct >= 100 ? "bg-destructive" : pct >= 85 ? "bg-warning" : "bg-primary";
  return (
    <div className={compact ? "w-24" : "w-full"}>
      <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
        <span className="font-mono tabular-nums">
          {allocated}h / {capacity}h
        </span>
        <span className="font-mono tabular-nums">{pct}%</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-surface-2">
        <div className={`h-full ${tone}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

/* ============================================================
   Activity Timeline (reusable)
   ============================================================ */
export type TimelineEvent = {
  id: string;
  icon?: any;
  tone?: "neutral" | "success" | "warning" | "danger" | "info" | "primary";
  actor: string;
  action: string;
  target?: string;
  description?: string;
  at: string; // human timestamp
  meta?: ReactNode;
};

export function Timeline({ events }: { events: TimelineEvent[] }) {
  return (
    <ol className="relative">
      {events.map((e, i) => {
        const Icon = e.icon ?? Circle;
        const tone = {
          neutral: "bg-surface-2 text-muted-foreground border-border",
          primary: "bg-primary/15 text-primary border-primary/25",
          success: "bg-success/15 text-success border-success/25",
          warning: "bg-warning/15 text-warning border-warning/25",
          danger: "bg-destructive/15 text-destructive border-destructive/25",
          info: "bg-info/15 text-info border-info/25",
        }[e.tone ?? "neutral"];
        return (
          <li key={e.id} className="relative flex gap-3 pb-4 last:pb-0">
            {i < events.length - 1 && (
              <span className="absolute left-[11px] top-6 bottom-0 w-px bg-border" />
            )}
            <span
              className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${tone}`}
            >
              <Icon className="h-3 w-3" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="text-[12.5px] leading-snug text-foreground">
                <span className="font-semibold">{e.actor}</span>{" "}
                <span className="text-muted-foreground">{e.action}</span>{" "}
                {e.target && <span className="font-medium">{e.target}</span>}
              </div>
              {e.description && (
                <div className="mt-0.5 text-[12px] text-muted-foreground">{e.description}</div>
              )}
              <div className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
                <Clock className="h-3 w-3" />
                <span className="font-mono tabular-nums">{e.at}</span>
                {e.meta}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ============================================================
   Comments (rich, mentions, attachments, replies, resolved, pinned)
   ============================================================ */
export type Comment = {
  id: string;
  author: string;
  role?: string;
  at: string;
  body: string;
  pinned?: boolean;
  resolved?: boolean;
  attachments?: { name: string; size: string }[];
  replies?: Comment[];
};

export function Comments({ initial }: { initial: Comment[] }) {
  const [items, setItems] = useState(initial);
  const [draft, setDraft] = useState("");
  const [filter, setFilter] = useState<"all" | "open" | "resolved" | "pinned">("all");

  const visible = items.filter((c) =>
    filter === "all"
      ? true
      : filter === "resolved"
        ? c.resolved
        : filter === "pinned"
          ? c.pinned
          : !c.resolved,
  );

  const post = () => {
    if (!draft.trim()) return;
    setItems((prev) => [
      ...prev,
      {
        id: `c-${Date.now()}`,
        author: "Priya Sharma",
        role: "Senior Lawyer",
        at: "just now",
        body: draft,
      },
    ]);
    setDraft("");
  };

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="flex items-center gap-1">
          {(["all", "open", "resolved", "pinned"] as const).map((k) => (
            <button
              key={k}
              onClick={() => setFilter(k)}
              className={`h-6 rounded px-2 text-[11.5px] font-medium capitalize transition-colors ${
                filter === k
                  ? "bg-surface-2 text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {k}
            </button>
          ))}
        </div>
        <div className="text-[11px] text-muted-foreground">{items.length} comments</div>
      </div>
      <div className="flex-1 space-y-3 p-3">
        {visible.map((c) => (
          <CommentRow key={c.id} c={c} />
        ))}
      </div>
      <div className="border-t border-border p-3">
        <RichTextEditor
          value={draft}
          onChange={setDraft}
          placeholder="Write a comment. Use @ to mention someone."
        />
        <div className="mt-2 flex items-center justify-between">
          <div className="flex items-center gap-1 text-muted-foreground">
            <button className="rounded p-1 hover:bg-surface-2" aria-label="Mention">
              <AtSign className="h-3.5 w-3.5" />
            </button>
            <button className="rounded p-1 hover:bg-surface-2" aria-label="Attach">
              <Paperclip className="h-3.5 w-3.5" />
            </button>
            <button className="rounded p-1 hover:bg-surface-2" aria-label="Emoji">
              <Smile className="h-3.5 w-3.5" />
            </button>
          </div>
          <Btn variant="primary" onClick={post}>
            Comment
          </Btn>
        </div>
      </div>
    </div>
  );
}

function CommentRow({ c }: { c: Comment }) {
  const [showReply, setShowReply] = useState(false);
  return (
    <div
      className={`rounded-lg border p-3 ${c.pinned ? "border-primary/30 bg-primary/[0.04]" : "border-border bg-surface"}`}
    >
      <div className="flex items-start gap-2.5">
        <Avatar name={c.author} size={24} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[12.5px]">
            <span className="font-semibold">{c.author}</span>
            {c.role && <span className="text-muted-foreground">· {c.role}</span>}
            <span className="ml-auto flex items-center gap-1 text-[11px] text-muted-foreground">
              {c.pinned && <Pin className="h-3 w-3 text-primary" />}
              {c.resolved && <CheckCircle2 className="h-3 w-3 text-success" />}
              <span className="font-mono">{c.at}</span>
            </span>
          </div>
          <p className="mt-1 text-[13px] leading-relaxed text-foreground">{c.body}</p>
          {c.attachments && c.attachments.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {c.attachments.map((a) => (
                <span
                  key={a.name}
                  className="inline-flex items-center gap-1.5 rounded border border-border bg-background px-2 py-1 text-[11.5px] text-muted-foreground"
                >
                  <Paperclip className="h-3 w-3" />
                  {a.name}
                  <span className="text-muted-foreground/70">· {a.size}</span>
                </span>
              ))}
            </div>
          )}
          <div className="mt-2 flex items-center gap-2 text-[11.5px] text-muted-foreground">
            <button
              onClick={() => setShowReply((s) => !s)}
              className="inline-flex items-center gap-1 hover:text-foreground"
            >
              <Reply className="h-3 w-3" /> Reply
            </button>
            <button className="inline-flex items-center gap-1 hover:text-foreground">
              <Edit3 className="h-3 w-3" /> Edit
            </button>
            <button className="inline-flex items-center gap-1 hover:text-foreground">
              <CheckCircle2 className="h-3 w-3" /> {c.resolved ? "Reopen" : "Resolve"}
            </button>
            <button className="inline-flex items-center gap-1 hover:text-destructive">
              <Trash2 className="h-3 w-3" /> Delete
            </button>
          </div>
          {c.replies && c.replies.length > 0 && (
            <div className="mt-3 space-y-2 border-l-2 border-border pl-3">
              {c.replies.map((r) => (
                <CommentRow key={r.id} c={r} />
              ))}
            </div>
          )}
          {showReply && (
            <div className="mt-2 rounded border border-border bg-background p-2">
              <textarea
                rows={2}
                className="w-full resize-none bg-transparent text-[12.5px] outline-none placeholder:text-muted-foreground"
                placeholder="Reply…"
              />
              <div className="mt-1 flex justify-end">
                <Btn variant="primary">Reply</Btn>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Rich Text Editor (lightweight, non-executing toolbar)
   ============================================================ */
export function RichTextEditor({
  value,
  onChange,
  placeholder,
  minHeight = 80,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  minHeight?: number;
}) {
  const tools = [
    { icon: Bold, label: "Bold" },
    { icon: Italic, label: "Italic" },
    { icon: List, label: "Bulleted list" },
    { icon: ListOrdered, label: "Numbered list" },
    { icon: Link2, label: "Link" },
    { icon: Code, label: "Code" },
    { icon: Undo2, label: "Undo" },
    { icon: Redo2, label: "Redo" },
  ];
  return (
    <div className="rounded-md border border-border bg-background focus-within:border-border-strong">
      <div className="flex items-center gap-0.5 border-b border-border px-1.5 py-1">
        {tools.map((t) => (
          <button
            key={t.label}
            type="button"
            aria-label={t.label}
            className="rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
          >
            <t.icon className="h-3.5 w-3.5" />
          </button>
        ))}
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        style={{ minHeight }}
        className="w-full resize-y bg-transparent px-3 py-2 text-[13px] leading-relaxed outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

/* ============================================================
   Attachments panel
   ============================================================ */
export type Attachment = {
  id: string;
  name: string;
  size: string;
  uploader: string;
  uploadedAt: string;
  version?: number;
  type?: "pdf" | "docx" | "image" | "text";
};

export function AttachmentsPanel({ initial }: { initial: Attachment[] }) {
  const [items, setItems] = useState(initial);
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setDrag(true);
      }}
      onDragLeave={() => setDrag(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDrag(false);
        Array.from(e.dataTransfer.files).forEach((f) =>
          setItems((prev) => [
            ...prev,
            {
              id: `f-${Date.now()}-${f.name}`,
              name: f.name,
              size: `${(f.size / 1024).toFixed(1)} KB`,
              uploader: "You",
              uploadedAt: "just now",
              version: 1,
              type: (f.name.split(".").pop() || "") as any,
            },
          ]),
        );
      }}
      className={`rounded-md border ${drag ? "border-primary/50 bg-primary/[0.05]" : "border-border bg-surface"}`}
    >
      <div className="flex items-center justify-between border-b border-border px-3 py-2">
        <div className="text-[12.5px] font-semibold">Attachments · {items.length}</div>
        <div className="flex items-center gap-1">
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              Array.from(e.target.files ?? []).forEach((f) =>
                setItems((prev) => [
                  ...prev,
                  {
                    id: `f-${Date.now()}-${f.name}`,
                    name: f.name,
                    size: `${(f.size / 1024).toFixed(1)} KB`,
                    uploader: "You",
                    uploadedAt: "just now",
                    version: 1,
                  },
                ]),
              );
            }}
          />
          <Btn variant="outline" onClick={() => inputRef.current?.click()}>
            <Upload className="h-3.5 w-3.5" /> Upload
          </Btn>
        </div>
      </div>
      <ul className="divide-y divide-border">
        {items.map((f) => {
          const Icon = f.type === "image" ? FileImage : f.type === "pdf" ? FileType2 : FileText;
          return (
            <li key={f.id} className="group flex items-center gap-3 px-3 py-2">
              <Icon className="h-4 w-4 shrink-0 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="truncate text-[12.5px] font-medium text-foreground">{f.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {f.uploader} · {f.uploadedAt} · {f.size}
                  {f.version ? ` · v${f.version}` : ""}
                </div>
              </div>
              <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                <IconBtn label="Preview">
                  <Eye className="h-3.5 w-3.5" />
                </IconBtn>
                <IconBtn label="Download">
                  <Download className="h-3.5 w-3.5" />
                </IconBtn>
                <IconBtn label="Version history">
                  <History className="h-3.5 w-3.5" />
                </IconBtn>
                <IconBtn label="More">
                  <MoreHorizontal className="h-3.5 w-3.5" />
                </IconBtn>
              </div>
            </li>
          );
        })}
        {items.length === 0 && (
          <li className="px-3 py-6 text-center text-[12px] text-muted-foreground">
            Drag &amp; drop files here or click Upload
          </li>
        )}
      </ul>
    </div>
  );
}

function IconBtn({
  children,
  label,
  ...rest
}: { children: ReactNode; label: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      aria-label={label}
      title={label}
      {...rest}
      className={`rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground ${rest.className ?? ""}`}
    >
      {children}
    </button>
  );
}

/* ============================================================
   Quick preview drawer (entity)
   ============================================================ */
export function QuickPreviewDrawer({
  open,
  onClose,
  title,
  subtitle,
  status,
  tabs,
  actions,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  status?: ReactNode;
  tabs?: { key: string; label: string }[];
  actions?: ReactNode;
  children: ReactNode;
}) {
  const [tab, setTab] = useState(tabs?.[0]?.key);
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="flex-1 bg-black/40 backdrop-blur-[1px]" onClick={onClose} />
      <aside className="flex h-full w-[520px] max-w-full flex-col border-l border-border bg-background shadow-2xl">
        <header className="flex items-start justify-between gap-3 border-b border-border px-4 py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 className="truncate text-[15px] font-semibold text-foreground">{title}</h2>
              {status}
            </div>
            {subtitle && <div className="mt-0.5 text-[12px] text-muted-foreground">{subtitle}</div>}
          </div>
          <div className="flex items-center gap-1">
            {actions}
            <IconBtn label="Close" onClick={onClose}>
              <X className="h-4 w-4" />
            </IconBtn>
          </div>
        </header>
        {tabs && (
          <div className="flex items-center gap-1 border-b border-border px-3">
            {tabs.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`relative h-9 px-3 text-[12.5px] font-medium ${
                    active ? "text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {t.label}
                  {active && <span className="absolute inset-x-0 bottom-0 h-[2px] bg-primary" />}
                </button>
              );
            })}
          </div>
        )}
        <div className="min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
      </aside>
    </div>
  );
}

/* ============================================================
   Filter builder (AND/OR nested)
   ============================================================ */
export type FilterRule = {
  id: string;
  field: string;
  op: string;
  value: string;
};

export function FilterBuilder({
  fields,
  initial = [],
}: {
  fields: string[];
  initial?: FilterRule[];
}) {
  const [conj, setConj] = useState<"AND" | "OR">("AND");
  const [rules, setRules] = useState<FilterRule[]>(
    initial.length ? initial : [{ id: "r1", field: fields[0], op: "equals", value: "" }],
  );
  const ops = ["equals", "not equals", "contains", ">", "<", "between"];
  return (
    <div className="rounded-md border border-border bg-surface p-2.5">
      <div className="mb-2 flex items-center gap-2 text-[12px] text-muted-foreground">
        <Filter className="h-3.5 w-3.5" /> Where
        <div className="ml-2 flex rounded border border-border overflow-hidden">
          {(["AND", "OR"] as const).map((c) => (
            <button
              key={c}
              onClick={() => setConj(c)}
              className={`h-6 px-2 text-[11px] font-semibold ${conj === c ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-surface-2"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <ul className="space-y-1.5">
        {rules.map((r, i) => (
          <li key={r.id} className="flex items-center gap-1.5">
            <span className="w-10 text-right text-[11px] font-mono uppercase text-muted-foreground">
              {i === 0 ? "where" : conj.toLowerCase()}
            </span>
            <Select
              value={r.field}
              options={fields}
              onChange={(v) =>
                setRules((s) => s.map((x) => (x.id === r.id ? { ...x, field: v } : x)))
              }
            />
            <Select
              value={r.op}
              options={ops}
              onChange={(v) => setRules((s) => s.map((x) => (x.id === r.id ? { ...x, op: v } : x)))}
            />
            <input
              value={r.value}
              onChange={(e) =>
                setRules((s) => s.map((x) => (x.id === r.id ? { ...x, value: e.target.value } : x)))
              }
              placeholder="value"
              className="h-7 min-w-0 flex-1 rounded border border-border bg-background px-2 text-[12px] outline-none focus:border-primary/60"
            />
            <IconBtn label="Remove" onClick={() => setRules((s) => s.filter((x) => x.id !== r.id))}>
              <X className="h-3.5 w-3.5" />
            </IconBtn>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center gap-1.5">
        <Btn
          variant="ghost"
          onClick={() =>
            setRules((s) => [
              ...s,
              { id: `r-${Date.now()}`, field: fields[0], op: "equals", value: "" },
            ])
          }
        >
          <Plus className="h-3.5 w-3.5" /> Add rule
        </Btn>
        <Btn variant="ghost">
          <Plus className="h-3.5 w-3.5" /> Add group
        </Btn>
        <div className="ml-auto flex items-center gap-1.5">
          <Btn variant="outline">Clear</Btn>
          <Btn variant="primary">Apply</Btn>
        </div>
      </div>
    </div>
  );
}

function Select({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (v: string) => void;
}) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-7 rounded border border-border bg-background px-1.5 text-[12px] outline-none focus:border-primary/60"
    >
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
    </select>
  );
}

/* ============================================================
   Saved views chips
   ============================================================ */
export function SavedViews({
  views,
  active,
  onSelect,
}: {
  views: { key: string; label: string; count?: number }[];
  active: string;
  onSelect: (k: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {views.map((v) => {
        const isActive = v.key === active;
        return (
          <button
            key={v.key}
            onClick={() => onSelect(v.key)}
            className={`inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-[12px] font-medium transition-colors ${
              isActive
                ? "border-primary/40 bg-primary/10 text-primary"
                : "border-border bg-surface text-muted-foreground hover:text-foreground"
            }`}
          >
            {v.label}
            {v.count !== undefined && (
              <span className="rounded bg-background/60 px-1 text-[10.5px] font-semibold tabular-nums">
                {v.count}
              </span>
            )}
          </button>
        );
      })}
      <button className="inline-flex h-7 items-center gap-1 rounded-md border border-dashed border-border px-2 text-[12px] text-muted-foreground hover:text-foreground">
        <Plus className="h-3 w-3" /> Save view
      </button>
    </div>
  );
}

/* ============================================================
   Bulk action bar (sticky-safe)
   ============================================================ */
export function BulkActionBar({
  count,
  onClear,
  actions,
}: {
  count: number;
  onClear: () => void;
  actions?: { label: string; icon: any; onClick?: () => void; tone?: "danger" }[];
}) {
  if (count === 0) return null;
  return (
    <div className="sticky bottom-3 z-10 mx-auto flex w-fit items-center gap-2 rounded-lg border border-border bg-surface px-2 py-1.5 shadow-lg">
      <span className="rounded bg-primary/15 px-2 py-0.5 text-[12px] font-semibold text-primary tabular-nums">
        {count} selected
      </span>
      <div className="flex items-center gap-0.5">
        {(
          actions ?? [
            { label: "Assign", icon: Reply },
            { label: "Export", icon: Download },
            { label: "Archive", icon: History },
            { label: "Delete", icon: Trash2, tone: "danger" as const },
          ]
        ).map((a) => (
          <button
            key={a.label}
            onClick={a.onClick}
            className={`inline-flex h-7 items-center gap-1.5 rounded px-2 text-[12px] font-medium hover:bg-surface-2 ${a.tone === "danger" ? "text-destructive" : "text-foreground"}`}
          >
            <a.icon className="h-3.5 w-3.5" />
            {a.label}
          </button>
        ))}
      </div>
      <div className="mx-1 h-4 w-px bg-border" />
      <button
        onClick={onClear}
        className="rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
        aria-label="Clear"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

/* ============================================================
   Keyboard shortcuts help dialog
   ============================================================ */
export const SHORTCUTS: { section: string; items: { keys: string[]; label: string }[] }[] = [
  {
    section: "Global",
    items: [
      { keys: ["⌘", "K"], label: "Open command palette" },
      { keys: ["/"], label: "Focus search" },
      { keys: ["?"], label: "Show keyboard shortcuts" },
      { keys: ["Esc"], label: "Close drawer / dialog" },
    ],
  },
  {
    section: "Create",
    items: [
      { keys: ["N"], label: "New task" },
      { keys: ["⇧", "N"], label: "New case" },
      { keys: ["C"], label: "New client" },
      { keys: ["T"], label: "New ticket" },
    ],
  },
  {
    section: "Navigation",
    items: [
      { keys: ["G", "D"], label: "Go to dashboard" },
      { keys: ["G", "C"], label: "Go to cases" },
      { keys: ["G", "T"], label: "Go to tasks" },
      { keys: ["G", "R"], label: "Go to reports" },
    ],
  },
];

export function ShortcutsDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    if (open) window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-background shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-border px-4 py-3">
          <div className="flex items-center gap-2">
            <Keyboard className="h-4 w-4 text-muted-foreground" />
            <h2 className="text-[14px] font-semibold">Keyboard shortcuts</h2>
          </div>
          <IconBtn label="Close" onClick={onClose}>
            <X className="h-4 w-4" />
          </IconBtn>
        </header>
        <div className="grid grid-cols-1 gap-6 p-5 sm:grid-cols-3">
          {SHORTCUTS.map((s) => (
            <div key={s.section}>
              <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                {s.section}
              </div>
              <ul className="space-y-1.5">
                {s.items.map((it) => (
                  <li
                    key={it.label}
                    className="flex items-center justify-between gap-3 text-[12.5px]"
                  >
                    <span className="text-foreground">{it.label}</span>
                    <span className="flex items-center gap-1">
                      {it.keys.map((k) => (
                        <kbd key={k} className="kbd">
                          {k}
                        </kbd>
                      ))}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Confirm dialog
   ============================================================ */
export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = "Confirm",
  tone = "danger",
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  tone?: "danger" | "primary";
}) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-lg border border-border bg-background p-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h3 className="text-[15px] font-semibold text-foreground">{title}</h3>
        {description && <p className="mt-2 text-[13px] text-muted-foreground">{description}</p>}
        <div className="mt-5 flex justify-end gap-2">
          <Btn variant="outline" onClick={onClose}>
            Cancel
          </Btn>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`inline-flex h-8 items-center rounded-md px-3 text-[12.5px] font-medium ${
              tone === "danger"
                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                : "bg-primary text-primary-foreground hover:bg-primary/90"
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   Density / column preferences
   ============================================================ */
export function DensityToggle({
  value,
  onChange,
}: {
  value: "comfortable" | "compact";
  onChange: (v: "comfortable" | "compact") => void;
}) {
  return (
    <div className="flex rounded-md border border-border overflow-hidden">
      {(["comfortable", "compact"] as const).map((v) => (
        <button
          key={v}
          onClick={() => onChange(v)}
          className={`h-7 px-2 text-[11.5px] font-medium capitalize ${
            value === v
              ? "bg-surface-2 text-foreground"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  );
}

/* ============================================================
   Row context menu (right-click)
   ============================================================ */
export function useContextMenu() {
  const [state, setState] = useState<{ x: number; y: number; open: boolean }>({
    x: 0,
    y: 0,
    open: false,
  });
  const open = (e: React.MouseEvent) => {
    e.preventDefault();
    setState({ x: e.clientX, y: e.clientY, open: true });
  };
  const close = () => setState((s) => ({ ...s, open: false }));
  useEffect(() => {
    if (!state.open) return;
    const h = () => close();
    window.addEventListener("click", h);
    return () => window.removeEventListener("click", h);
  }, [state.open]);
  return { open, close, state };
}

export function ContextMenu({
  state,
  items,
}: {
  state: { x: number; y: number; open: boolean };
  items: { label: string; icon?: any; onClick?: () => void; tone?: "danger"; shortcut?: string }[];
}) {
  if (!state.open) return null;
  return (
    <div
      className="fixed z-50 min-w-[200px] rounded-md border border-border bg-background p-1 shadow-xl"
      style={{ left: state.x, top: state.y }}
    >
      {items.map((it, i) => (
        <button
          key={i}
          onClick={it.onClick}
          className={`flex w-full items-center gap-2 rounded px-2 py-1.5 text-left text-[12.5px] hover:bg-surface-2 ${it.tone === "danger" ? "text-destructive" : "text-foreground"}`}
        >
          {it.icon && <it.icon className="h-3.5 w-3.5" />}
          <span className="flex-1">{it.label}</span>
          {it.shortcut && (
            <span className="text-[10.5px] text-muted-foreground">{it.shortcut}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/* ============================================================
   Inline edit
   ============================================================ */
export function InlineEdit({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  useEffect(() => setDraft(value), [value]);
  if (editing) {
    return (
      <input
        autoFocus
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={() => {
          onChange(draft);
          setEditing(false);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            onChange(draft);
            setEditing(false);
          }
          if (e.key === "Escape") {
            setDraft(value);
            setEditing(false);
          }
        }}
        placeholder={placeholder}
        className="h-7 rounded border border-primary/40 bg-background px-1.5 text-[13px] outline-none"
      />
    );
  }
  return (
    <button
      onClick={() => setEditing(true)}
      className="group inline-flex items-center gap-1 rounded px-1 py-0.5 text-[13px] text-foreground hover:bg-surface-2"
    >
      {value || <span className="text-muted-foreground">{placeholder}</span>}
      <Edit3 className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-60" />
    </button>
  );
}

/* ============================================================
   Toast queue (sonner-lite)
   ============================================================ */
type Toast = {
  id: string;
  tone: "success" | "error" | "warning" | "info";
  title: string;
  description?: string;
  undo?: () => void;
};
let toastListeners: ((t: Toast) => void)[] = [];
export function pushToast(t: Omit<Toast, "id">) {
  toastListeners.forEach((l) => l({ ...t, id: `t-${Date.now()}-${Math.random()}` }));
}
export function ToastHost() {
  const [items, setItems] = useState<Toast[]>([]);
  useEffect(() => {
    const on = (t: Toast) => {
      setItems((prev) => [...prev, t]);
      setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== t.id)), 5000);
    };
    toastListeners.push(on);
    return () => {
      toastListeners = toastListeners.filter((l) => l !== on);
    };
  }, []);
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[340px] flex-col gap-2">
      {items.map((t) => {
        const tone = {
          success: "border-success/30 bg-success/10 text-success",
          error: "border-destructive/30 bg-destructive/10 text-destructive",
          warning: "border-warning/30 bg-warning/10 text-warning",
          info: "border-info/30 bg-info/10 text-info",
        }[t.tone];
        return (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-lg border bg-background p-3 shadow-lg ${tone}`}
          >
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <div className="min-w-0 flex-1">
                <div className="text-[12.5px] font-semibold text-foreground">{t.title}</div>
                {t.description && (
                  <div className="mt-0.5 text-[12px] text-muted-foreground">{t.description}</div>
                )}
                {t.undo && (
                  <button onClick={t.undo} className="mt-1 text-[11.5px] font-semibold underline">
                    Undo
                  </button>
                )}
              </div>
              <button
                onClick={() => setItems((prev) => prev.filter((x) => x.id !== t.id))}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ============================================================
   Recent items store
   ============================================================ */
const RECENT_KEY = "sw.recent";
export type RecentItem = { kind: string; id: string; label: string; to: string; at: number };
export function pushRecent(item: Omit<RecentItem, "at">) {
  try {
    const cur: RecentItem[] = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
    const next = [{ ...item, at: Date.now() }, ...cur.filter((x) => x.to !== item.to)].slice(0, 20);
    localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {}
}
export function getRecent(): RecentItem[] {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || "[]");
  } catch {
    return [];
  }
}

/* ============================================================
   Workflow progress (stepper)
   ============================================================ */
export function WorkflowSteps({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex items-stretch gap-1 overflow-x-auto">
      {steps.map((s, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={s} className="flex flex-1 min-w-[110px] items-center gap-2">
            <div
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-semibold ${
                done
                  ? "border-success/30 bg-success/15 text-success"
                  : active
                    ? "border-primary/40 bg-primary/15 text-primary"
                    : "border-border bg-surface text-muted-foreground"
              }`}
            >
              {done ? <CheckCircle2 className="h-3 w-3" /> : i + 1}
            </div>
            <div className="min-w-0">
              <div
                className={`truncate text-[12px] font-medium ${active ? "text-foreground" : "text-muted-foreground"}`}
              >
                {s}
              </div>
            </div>
            {i < steps.length - 1 && (
              <div className={`ml-1 h-px flex-1 ${done ? "bg-success/40" : "bg-border"}`} />
            )}
          </li>
        );
      })}
    </ol>
  );
}
