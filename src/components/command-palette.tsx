import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Calendar,
  CheckSquare,
  Command as CommandIcon,
  CornerDownLeft,
  FileText,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Shield,
  Ticket,
  Upload,
  User,
  Users,
} from "lucide-react";

type Item = {
  id: string;
  title: string;
  subtitle?: string;
  group:
    "Actions" | "Navigation" | "Cases" | "Clients" | "People" | "Documents" | "Tasks" | "Recent";
  icon: any;
  hint?: string;
  to?: string;
  onRun?: () => void;
};

const NAV: Item[] = [
  {
    id: "nav-dash",
    title: "Dashboard",
    group: "Navigation",
    icon: LayoutDashboard,
    to: "/",
    hint: "G D",
  },
  {
    id: "nav-cases",
    title: "Cases",
    group: "Navigation",
    icon: Briefcase,
    to: "/cases",
    hint: "G C",
  },
  {
    id: "nav-clients",
    title: "Clients",
    group: "Navigation",
    icon: Users,
    to: "/clients",
    hint: "G L",
  },
  {
    id: "nav-tasks",
    title: "Tasks",
    group: "Navigation",
    icon: CheckSquare,
    to: "/tasks",
    hint: "G T",
  },
  {
    id: "nav-docs",
    title: "Documents",
    group: "Navigation",
    icon: FileText,
    to: "/documents",
    hint: "G F",
  },
  { id: "nav-tickets", title: "Tickets", group: "Navigation", icon: Ticket, to: "/tickets" },
  { id: "nav-chat", title: "Chat", group: "Navigation", icon: MessageSquare, to: "/chat" },
  { id: "nav-cal", title: "Calendar", group: "Navigation", icon: Calendar, to: "/calendar" },
  { id: "nav-reports", title: "Reports", group: "Navigation", icon: BarChart3, to: "/reports" },
  {
    id: "nav-admin",
    title: "Administration",
    group: "Navigation",
    icon: Shield,
    to: "/administration",
  },
  { id: "nav-settings", title: "Settings", group: "Navigation", icon: Settings, to: "/settings" },
];

const ACTIONS: Item[] = [
  {
    id: "act-case",
    title: "Create case",
    subtitle: "New matter",
    group: "Actions",
    icon: Plus,
    hint: "N C",
  },
  {
    id: "act-client",
    title: "Create client",
    subtitle: "Add new client",
    group: "Actions",
    icon: Plus,
    hint: "N L",
  },
  {
    id: "act-task",
    title: "Assign task",
    subtitle: "New task",
    group: "Actions",
    icon: Plus,
    hint: "N T",
  },
  { id: "act-upload", title: "Upload document", group: "Actions", icon: Upload, hint: "U" },
  { id: "act-invite", title: "Invite person", group: "Actions", icon: User },
];

const RESULTS: Item[] = [
  {
    id: "case-2041",
    title: "Kaur v. Meridian Holdings",
    subtitle: "CS-2041 · Litigation · Priya Sharma",
    group: "Cases",
    icon: Briefcase,
    to: "/cases/CS-2041",
  },
  {
    id: "case-2118",
    title: "Aeon Labs — IP Portfolio",
    subtitle: "CS-2118 · IP · Rohan Mehta",
    group: "Cases",
    icon: Briefcase,
    to: "/cases/CS-2118",
  },
  {
    id: "case-1998",
    title: "State v. Ramanathan",
    subtitle: "CS-1998 · Criminal · Priya Sharma",
    group: "Cases",
    icon: Briefcase,
    to: "/cases/CS-1998",
  },
  {
    id: "case-2087",
    title: "Northwind — Series B DD",
    subtitle: "CS-2087 · Corporate",
    group: "Cases",
    icon: Briefcase,
    to: "/cases/CS-2087",
  },
  {
    id: "cli-87",
    title: "Northwind Trading Co.",
    subtitle: "CL-0087 · 6 active matters",
    group: "Clients",
    icon: Users,
    to: "/clients/CL-0087",
  },
  {
    id: "cli-421",
    title: "Aeon Laboratories Pvt Ltd",
    subtitle: "CL-0421 · 3 active matters",
    group: "Clients",
    icon: Users,
    to: "/clients/CL-0421",
  },
  {
    id: "cli-33",
    title: "Halcyon Estates LLP",
    subtitle: "CL-0033 · 2 active matters",
    group: "Clients",
    icon: Users,
    to: "/clients/CL-0033",
  },
  {
    id: "ppl-priya",
    title: "Priya Sharma",
    subtitle: "Senior Lawyer · priya.sharma@stillworks.law",
    group: "People",
    icon: User,
  },
  {
    id: "ppl-rohan",
    title: "Rohan Mehta",
    subtitle: "Lawyer · rohan.mehta@stillworks.law",
    group: "People",
    icon: User,
  },
  {
    id: "ppl-anika",
    title: "Anika Rao",
    subtitle: "Junior Lawyer · anika.rao@stillworks.law",
    group: "People",
    icon: User,
  },
  {
    id: "doc-motion",
    title: "Motion_to_Dismiss_v4.docx",
    subtitle: "CS-2041 · 246 KB · v4",
    group: "Documents",
    icon: FileText,
    to: "/documents",
  },
  {
    id: "doc-spa",
    title: "SPA_annotated.pdf",
    subtitle: "CS-2118 · 912 KB · v2",
    group: "Documents",
    icon: FileText,
    to: "/documents",
  },
  {
    id: "tsk-8421",
    title: "Redline settlement agreement",
    subtitle: "T-8421 · Due today · High",
    group: "Tasks",
    icon: CheckSquare,
    to: "/tasks",
  },
  {
    id: "tsk-8398",
    title: "File response to interrogatories",
    subtitle: "T-8398 · Overdue · High",
    group: "Tasks",
    icon: CheckSquare,
    to: "/tasks",
  },
];

const RECENT: Item[] = [
  {
    id: "rec-2041",
    title: "Kaur v. Meridian Holdings",
    subtitle: "Opened 4 min ago",
    group: "Recent",
    icon: Briefcase,
    to: "/cases/CS-2041",
  },
  {
    id: "rec-motion",
    title: "Motion_to_Dismiss_v4.docx",
    subtitle: "Opened 12 min ago",
    group: "Recent",
    icon: FileText,
    to: "/documents",
  },
  {
    id: "rec-tasks",
    title: "My tasks",
    subtitle: "Opened 1 hr ago",
    group: "Recent",
    icon: CheckSquare,
    to: "/tasks",
  },
];

const ALL = [...ACTIONS, ...NAV, ...RESULTS];

export function CommandPalette({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQ("");
      setActive(0);
      queueMicrotask(() => inputRef.current?.focus());
    }
  }, [open]);

  const items = useMemo(() => {
    const query = q.trim().toLowerCase();
    if (!query) {
      return [...RECENT, ...ACTIONS.slice(0, 4), ...NAV.slice(0, 6)];
    }
    return ALL.filter(
      (i) =>
        i.title.toLowerCase().includes(query) ||
        (i.subtitle ?? "").toLowerCase().includes(query) ||
        i.group.toLowerCase().includes(query),
    ).slice(0, 40);
  }, [q]);

  const groups = useMemo(() => {
    const map = new Map<string, Item[]>();
    items.forEach((it) => {
      const arr = map.get(it.group) ?? [];
      arr.push(it);
      map.set(it.group, arr);
    });
    return Array.from(map.entries());
  }, [items]);

  const run = (it: Item) => {
    onOpenChange(false);
    if (it.to) navigate(it.to);
    it.onRun?.();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => Math.min(items.length - 1, a + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(0, a - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const it = items[active];
      if (it) run(it);
    } else if (e.key === "Escape") {
      onOpenChange(false);
    }
  };

  if (!open) return null;

  let flat = -1;
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-50 flex items-start justify-center bg-background/60 pt-[10vh] backdrop-blur-sm"
      onClick={() => onOpenChange(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[640px] overflow-hidden rounded-xl border border-border-strong bg-popover shadow-2xl ring-1 ring-black/20"
      >
        <div className="flex h-11 items-center gap-2 border-b border-border px-3">
          <Search className="h-4 w-4 text-muted-foreground" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setActive(0);
            }}
            onKeyDown={onKey}
            placeholder="Search cases, clients, people, documents, actions…"
            className="h-full flex-1 bg-transparent text-[13.5px] placeholder:text-muted-foreground focus:outline-none"
          />
          <span className="kbd">ESC</span>
        </div>

        <div className="max-h-[52vh] overflow-y-auto p-1.5">
          {items.length === 0 && (
            <div className="px-4 py-10 text-center text-[13px] text-muted-foreground">
              No matches for <span className="font-medium text-foreground">"{q}"</span>
            </div>
          )}
          {groups.map(([g, list]) => (
            <div key={g} className="mb-1">
              <div className="px-2 pb-1 pt-2 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground/80">
                {g}
              </div>
              <ul>
                {list.map((it) => {
                  flat += 1;
                  const isActive = flat === active;
                  const Icon = it.icon;
                  return (
                    <li key={it.id}>
                      <button
                        onMouseEnter={() => setActive(flat)}
                        onClick={() => run(it)}
                        className={`flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left text-[13px] ${
                          isActive ? "bg-primary/15 text-foreground" : "hover:bg-accent"
                        }`}
                      >
                        <Icon
                          className={`h-4 w-4 shrink-0 ${isActive ? "text-primary" : "text-muted-foreground"}`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate">{it.title}</div>
                          {it.subtitle && (
                            <div className="truncate text-[11.5px] text-muted-foreground">
                              {it.subtitle}
                            </div>
                          )}
                        </div>
                        {it.hint && <span className="kbd">{it.hint}</span>}
                        {isActive && <ArrowRight className="h-3.5 w-3.5 text-primary" />}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        <div className="flex h-9 items-center justify-between gap-3 border-t border-border bg-surface-2/50 px-3 text-[11px] text-muted-foreground">
          <div className="flex items-center gap-2">
            <CommandIcon className="h-3 w-3" /> Command Palette
          </div>
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1">
              <span className="kbd">↑</span>
              <span className="kbd">↓</span> Navigate
            </span>
            <span className="flex items-center gap-1">
              <span className="kbd">
                <CornerDownLeft className="h-2.5 w-2.5" />
              </span>{" "}
              Open
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
