import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Briefcase,
  CheckSquare,
  MessageSquare,
  MoreHorizontal,
  Plus,
  X,
  Search,
  Users,
  FileText,
  Ticket,
  Calendar,
  BarChart3,
  Shield,
  Bell,
  Activity,
  Settings,
  HelpCircle,
  HardDrive,
  ShieldCheck,
  Sparkles,
  Workflow,
  GitBranch,
  KeyRound,
  UserCircle2,
  UserPlus,
  FileUp,
  Briefcase as BriefcaseIcon,
  Building2,
  X as XIcon,
} from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

/* -------------------------------------------------------------------------- */
/* Mobile bottom navigation — Home / Cases / Tasks / Chat / More              */
/* -------------------------------------------------------------------------- */

const PRIMARY = [
  { to: "/", label: "Home", icon: LayoutDashboard, match: (p: string) => p === "/" },
  { to: "/cases", label: "Cases", icon: Briefcase, match: (p: string) => p.startsWith("/cases") },
  { to: "/tasks", label: "Tasks", icon: CheckSquare, match: (p: string) => p.startsWith("/tasks") },
  {
    to: "/chat",
    label: "Chat",
    icon: MessageSquare,
    badge: 3,
    match: (p: string) => p.startsWith("/chat"),
  },
  {
    to: "/user-settings",
    label: "Profile",
    icon: UserCircle2,
    match: (p: string) => p.startsWith("/user-settings") || p.startsWith("/profile"),
  },
];

const MORE_GROUPS: {
  label: string;
  items: { to: string; label: string; icon: any; badge?: string }[];
}[] = [
    {
      label: "Workspace",
      items: [
        { to: "/clients", label: "Clients", icon: Users },
        { to: "/documents", label: "Documents", icon: FileText },
        { to: "/calendar", label: "Calendar", icon: Calendar },
        { to: "/notifications", label: "Notifications", icon: Bell, badge: "24" },
        { to: "/reports", label: "Reports", icon: BarChart3 },
      ],
    },
    {
      label: "Account",
      items: [
        { to: "/administration", label: "Administration", icon: Shield },
        { to: "/help", label: "Help center", icon: HelpCircle },
      ],
    },
  ];

const CREATE_ACTIONS: { to: string; label: string; icon: any; desc: string }[] = [
  { to: "/cases/new", label: "New case", icon: BriefcaseIcon, desc: "Open a new matter" },
  { to: "/tasks", label: "New task", icon: CheckSquare, desc: "Assign work" },
  { to: "/clients/new", label: "New client", icon: UserPlus, desc: "Add a client record" },
  { to: "/documents", label: "Upload document", icon: FileUp, desc: "Attach files to a matter" },
  { to: "/chat", label: "New message", icon: MessageSquare, desc: "Start a conversation" },
];

export function MobileNav() {
  const [moreOpen, setMoreOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const pathname = useLocation().pathname;

  useEffect(() => {
    setMoreOpen(false);
    setCreateOpen(false);
  }, [pathname]);

  const moreActive = !PRIMARY.some((p) => p.match(pathname));

  return (
    <>
      {/* Floating Action Button — quick create */}
      <button
        onClick={() => setCreateOpen(true)}
        aria-label="Quick create"
        className="fixed bottom-[76px] right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg shadow-primary/30 ring-4 ring-background transition-transform active:scale-95 md:hidden"
      >
        <Plus className="h-6 w-6" />
      </button>

      {/* Bottom navigation bar */}
      <nav
        aria-label="Primary"
        className="fixed inset-x-0 bottom-0 z-40 flex h-16 border-t border-border bg-background/95 backdrop-blur-md md:hidden"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        {PRIMARY.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`relative flex flex-1 flex-col items-center justify-center gap-0.5 text-[10.5px] font-medium transition-colors ${active ? "text-primary" : "text-muted-foreground"
                }`}
            >
              <div className="relative">
                <Icon className="h-[22px] w-[22px]" strokeWidth={active ? 2.2 : 1.75} />
                {item.badge ? (
                  <span className="absolute -right-2 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[9px] font-semibold text-destructive-foreground">
                    {item.badge}
                  </span>
                ) : null}
              </div>
              <span>{item.label}</span>
              {active && <span className="absolute inset-x-6 top-0 h-[2px] rounded-b bg-primary" />}
            </Link>
          );
        })}
        {/* "More" is intentionally removed — hidden modules stay reachable via
            the Profile screen menu and via direct URLs / command palette. */}
      </nav>

      {/* More — full-screen sheet with every module */}
      {moreOpen && (
        <FullScreenSheet title="More" onClose={() => setMoreOpen(false)}>
          <div className="border-b border-border p-3">
            <div className="flex items-center gap-3 rounded-xl bg-surface-2 p-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/20 text-[14px] font-semibold text-primary">
                PS
              </div>
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-[14px] font-semibold">Priya Sharma</div>
                <div className="truncate text-[12px] text-muted-foreground">
                  Senior Lawyer · Litigation
                </div>
              </div>
              <span className="rounded-full bg-success/20 px-2 py-0.5 text-[10.5px] font-semibold text-success">
                Online
              </span>
            </div>
            <Link
              to="/"
              onClick={(e) => {
                e.preventDefault();
                setMoreOpen(false);
                // Trigger palette via keyboard event
                setTimeout(() => {
                  const ev = new KeyboardEvent("keydown", { key: "k", ctrlKey: true });
                  window.dispatchEvent(ev);
                }, 50);
              }}
              className="mt-3 flex h-11 items-center gap-2.5 rounded-lg border border-border bg-surface px-3 text-[13.5px] text-muted-foreground active:bg-accent"
            >
              <Search className="h-4 w-4" />
              Search everything
            </Link>
          </div>

          <div className="space-y-5 p-3 pb-8">
            {MORE_GROUPS.map((g) => (
              <div key={g.label}>
                <div className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground/80">
                  {g.label}
                </div>
                <ul className="overflow-hidden rounded-xl border border-border bg-surface">
                  {g.items.map((item, i) => {
                    const Icon = item.icon;
                    return (
                      <li key={item.to} className={i > 0 ? "border-t border-border/60" : ""}>
                        <Link
                          to={item.to}
                          className="flex h-12 items-center gap-3 px-3 text-[13.5px] font-medium active:bg-accent"
                        >
                          <Icon className="h-[18px] w-[18px] text-muted-foreground" />
                          <span className="flex-1">{item.label}</span>
                          {item.badge && (
                            <span className="rounded bg-warning/20 px-1.5 py-0.5 text-[10.5px] font-semibold text-warning">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </FullScreenSheet>
      )}

      {/* Quick create — bottom sheet */}
      {createOpen && (
        <BottomSheet title="Create new" onClose={() => setCreateOpen(false)}>
          <ul className="pb-4">
            {CREATE_ACTIONS.map((a, i) => {
              const Icon = a.icon;
              return (
                <li key={a.to + a.label} className={i > 0 ? "border-t border-border/60" : ""}>
                  <Link
                    to={a.to}
                    onClick={() => setCreateOpen(false)}
                    className="flex items-center gap-3 px-4 py-3.5 active:bg-accent"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/12 text-primary">
                      <Icon className="h-[18px] w-[18px]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[14px] font-semibold">{a.label}</div>
                      <div className="text-[12px] text-muted-foreground">{a.desc}</div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </BottomSheet>
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable mobile primitives                                                 */
/* -------------------------------------------------------------------------- */

export function FullScreenSheet({
  title,
  onClose,
  children,
  headerRight,
}: {
  title: ReactNode;
  onClose: () => void;
  children: ReactNode;
  headerRight?: ReactNode;
}) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background md:hidden">
      <header
        className="flex h-14 shrink-0 items-center gap-2 border-b border-border px-3"
        style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="flex h-10 w-10 items-center justify-center rounded-md text-muted-foreground active:bg-surface"
        >
          <X className="h-5 w-5" />
        </button>
        <div className="flex-1 text-[15px] font-semibold">{title}</div>
        {headerRight}
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}

export function BottomSheet({
  title,
  onClose,
  children,
  open = true,
}: {
  title?: ReactNode;
  onClose: () => void;
  children: ReactNode;
  open?: boolean;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end md:hidden" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" aria-hidden />
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-h-[85dvh] overflow-hidden rounded-t-2xl border-t border-border bg-popover shadow-2xl"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="mx-auto mt-2 mb-1 h-1 w-10 rounded-full bg-border-strong" />
        {title && (
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="text-[14px] font-semibold">{title}</div>
            <button
              onClick={onClose}
              aria-label="Close"
              className="text-muted-foreground active:text-foreground"
            >
              <XIcon className="h-4 w-4" />
            </button>
          </div>
        )}
        <div className="max-h-[80dvh] overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}
