import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  Briefcase,
  CheckSquare,
  FileText,
  Ticket,
  MessageSquare,
  Calendar,
  BarChart3,
  Shield,
  Settings,
  Search,
  Plus,
  Bell,
  Command,
  ChevronsLeft,
  Menu,
  Scale,
  ChevronDown,
  ChevronRight,
  LogOut,
  UserCircle2,
  KeyRound,
  HelpCircle,
  FileUp,
  UserPlus,
  Activity,
  ShieldCheck,
} from "lucide-react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { CommandPalette } from "./command-palette";
import { ShortcutsDialog, ToastHost, StatusBanner } from "./enterprise";
import { StatusFooter } from "./status-footer";
import { MobileNav } from "./mobile-nav";
import { useTheme } from "../lib/theme";
import { useAuth } from "@/lib/auth";

// Mobile page-title lookup for the compact mobile header
const MOBILE_TITLES: { match: (p: string) => boolean; title: string }[] = [
  { match: (p) => p === "/", title: "Home" },
  { match: (p) => p.startsWith("/cases/new"), title: "New case" },
  { match: (p) => /^\/cases\/[^/]+/.test(p), title: "Case" },
  { match: (p) => p === "/cases", title: "Cases" },
  { match: (p) => p.startsWith("/clients/new"), title: "New client" },
  { match: (p) => /^\/clients\/[^/]+/.test(p), title: "Client" },
  { match: (p) => p === "/clients", title: "Clients" },
  { match: (p) => p === "/tasks", title: "Tasks" },
  { match: (p) => p === "/chat", title: "Chat" },
  { match: (p) => p === "/calendar", title: "Calendar" },
  { match: (p) => p === "/notifications", title: "Notifications" },
  { match: (p) => p === "/documents", title: "Documents" },
  { match: (p) => p === "/tickets", title: "Tickets" },
  { match: (p) => p === "/reports", title: "Reports" },
  { match: (p) => p === "/activity", title: "Activity" },
  { match: (p) => p === "/approvals", title: "Approvals" },
  { match: (p) => p === "/employees", title: "Employees" },
  { match: (p) => p === "/departments", title: "Departments" },
  { match: (p) => p === "/administration", title: "Administration" },
  { match: (p) => p === "/settings", title: "Settings" },
  { match: (p) => p === "/user-settings", title: "My settings" },
  { match: (p) => p === "/help", title: "Help" },
  { match: (p) => p === "/audit", title: "Audit log" },
  { match: (p) => p === "/storage", title: "Storage" },
  { match: (p) => p === "/admin-dashboard", title: "Admin Dashboard" },
];
function mobileTitleFor(p: string): string {
  return MOBILE_TITLES.find((m) => m.match(p))?.title ?? "StillWorks";
}

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  badge?: string;
  badgeTone?: "default" | "primary" | "warning";
  adminOnly?: boolean;
};

const NAV: { key: string; label: string; items: NavItem[] }[] = [
  {
    key: "main",
    label: "Workspace",
    items: [
      { to: "/", label: "Dashboard", icon: LayoutDashboard },
      { to: "/clients", label: "Clients", icon: Users },
      { to: "/cases", label: "Cases", icon: Briefcase },
      { to: "/tasks", label: "Tasks", icon: CheckSquare },
      { to: "/documents", label: "Documents", icon: FileText },
      { to: "/chat", label: "Chat", icon: MessageSquare, badge: "3", badgeTone: "primary" },
      { to: "/calendar", label: "Calendar", icon: Calendar },
      { to: "/reports", label: "Reports", icon: BarChart3 },
    ],
  },
  {
    key: "admin",
    label: "Management",
    items: [
      { to: "/admin-dashboard", label: "Admin Dashboard", icon: ShieldCheck, adminOnly: true },
      { to: "/employees", label: "Employees", icon: Users },
      { to: "/departments", label: "Departments", icon: Briefcase },
      { to: "/tickets", label: "Tickets", icon: Ticket },
      { to: "/audit", label: "Audit Log", icon: Activity },
    ],
  },
  {
    key: "account",
    label: "Account",
    items: [
      { to: "/administration", label: "Administration", icon: Shield },
      { to: "/user-settings", label: "Profile", icon: UserCircle2 },
    ],
  },
];

const STORAGE_KEY_COLLAPSED = "sw.sidebar.collapsed";
const STORAGE_KEY_GROUPS = "sw.sidebar.groups";

export function AppShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" || user?.role === "super_admin";

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(
    Object.fromEntries(NAV.map((g) => [g.key, true])),
  );
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);
  const pathname = useLocation().pathname;
  const navigate = useNavigate();

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(max-width: 1279px) and (min-width: 768px)");
    const onChange = () => {
      if (mql.matches) setCollapsed(true);
    };
    onChange();
    mql.addEventListener?.("change", onChange);
    return () => mql.removeEventListener?.("change", onChange);
  }, []);

  useEffect(() => {
    try {
      const c = localStorage.getItem(STORAGE_KEY_COLLAPSED);
      if (c) setCollapsed(c === "1");
      const g = localStorage.getItem(STORAGE_KEY_GROUPS);
      if (g) setOpenGroups(JSON.parse(g));
    } catch { }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_COLLAPSED, collapsed ? "1" : "0");
    } catch { }
  }, [collapsed]);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_GROUPS, JSON.stringify(openGroups));
    } catch { }
  }, [openGroups]);

  // Global keyboard shortcuts
  useEffect(() => {
    let gPending = false;
    let gTimer: ReturnType<typeof setTimeout> | null = null;
    const isTyping = (t: EventTarget | null) => {
      const el = t as HTMLElement | null;
      if (!el) return false;
      const tag = el.tagName;
      return tag === "INPUT" || tag === "TEXTAREA" || (el as any).isContentEditable;
    };
    const h = (e: KeyboardEvent) => {
      if ((e.key === "k" || e.key === "K") && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (isTyping(e.target)) return;
      if (e.key === "/") {
        e.preventDefault();
        setPaletteOpen(true);
        return;
      }
      if (e.key === "?") {
        e.preventDefault();
        setShortcutsOpen(true);
        return;
      }
      if (e.key === "Escape") {
        setShortcutsOpen(false);
        return;
      }
      if (gPending) {
        gPending = false;
        if (gTimer) clearTimeout(gTimer);
        const map: Record<string, string> = {
          d: "/",
          c: "/cases",
          t: "/tasks",
          r: "/reports",
          l: "/clients",
          e: "/employees",
          n: "/notifications",
          h: "/help",
        };
        const dest = map[e.key.toLowerCase()];
        if (dest) {
          e.preventDefault();
          navigate(dest);
        }
        return;
      }
      if (e.key === "g" || e.key === "G") {
        gPending = true;
        gTimer = setTimeout(() => {
          gPending = false;
        }, 900);
        return;
      }
      if (e.shiftKey && e.key === "N") {
        e.preventDefault();
        navigate("/cases");
        return;
      }
      if (e.key === "n") {
        e.preventDefault();
        navigate("/tasks");
        return;
      }
      if (e.key === "c") {
        e.preventDefault();
        navigate("/clients");
        return;
      }
      if (e.key === "t") {
        e.preventDefault();
        navigate("/tickets");
        return;
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [navigate]);

  const mobileTitle = mobileTitleFor(pathname);

  // Filter navigation items based on user role
  const filteredNAV = NAV.map((group) => ({
    ...group,
    items: group.items.filter((item) => {
      if (item.adminOnly && !isAdmin) {
        return false;
      }
      return true;
    }),
  })).filter((group) => group.items.length > 0);

  return (
    <div className="flex h-dvh w-full overflow-hidden bg-background text-foreground">
      <aside
        className={`hidden shrink-0 flex-col border-r border-sidebar-border bg-sidebar transition-[width] duration-200 md:flex ${collapsed ? "md:w-[64px]" : "md:w-[248px]"
          }`}
      >
        {/* Workspace switcher */}
        <div className="flex h-13 items-center gap-2.5 border-b border-sidebar-border px-3">
          <button
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary/15 transition-colors"
            aria-label="Workspace"
          >
            <Scale className="h-4 w-4" />
          </button>
          {!collapsed && (
            <button className="flex min-w-0 flex-1 items-center gap-1.5 rounded-lg px-2 py-1 text-left leading-tight hover:bg-sidebar-accent transition-colors">
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-semibold tracking-tight text-sidebar-accent-foreground">
                  StillWorks
                </div>
                <div className="truncate text-[12px] text-muted-foreground">
                  Mumbai · Litigation
                </div>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
            </button>
          )}
          <button
            onClick={() => setCollapsed((c) => !c)}
            aria-label="Toggle sidebar"
            className="ml-auto flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-foreground"
          >
            <ChevronsLeft
              className={`h-4 w-4 transition-transform duration-200 ${collapsed ? "rotate-180" : ""}`}
            />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-2.5 py-4">
          {filteredNAV.map((group) => {
            const isOpen = openGroups[group.key] ?? true;
            return (
              <div key={group.key} className="mb-4">
                {!collapsed && (
                  <button
                    onClick={() => setOpenGroups((s) => ({ ...s, [group.key]: !isOpen }))}
                    className="flex w-full items-center gap-1.5 rounded-lg px-2 pb-2 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground/70 hover:text-muted-foreground transition-colors"
                  >
                    <ChevronRight
                      className={`h-3 w-3 transition-transform ${isOpen ? "rotate-90" : ""}`}
                    />
                    {group.label}
                  </button>
                )}
                {(collapsed || isOpen) && (
                  <ul className="space-y-0.5">
                    {group.items.map((item) => {
                      const active =
                        item.to === "/"
                          ? pathname === "/"
                          : pathname === item.to || pathname.startsWith(item.to + "/");
                      const Icon = item.icon;
                      return (
                        <li key={item.to}>
                          <Link
                            to={item.to}
                            title={collapsed ? item.label : undefined}
                            className={`group flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-[14px] font-medium transition-colors ${active
                              ? "bg-sidebar-accent text-sidebar-accent-foreground"
                              : "text-sidebar-foreground hover:bg-sidebar-accent/60 hover:text-foreground"
                              }`}
                          >
                            <Icon
                              className={`h-[18px] w-[18px] shrink-0 ${active ? "text-primary" : "text-muted-foreground group-hover:text-foreground"}`}
                            />
                            {!collapsed && (
                              <>
                                <span className="truncate">{item.label}</span>
                                {item.badge && (
                                  <span
                                    className={`ml-auto rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${item.badgeTone === "primary"
                                      ? "bg-primary/15 text-primary"
                                      : item.badgeTone === "warning"
                                        ? "bg-warning/15 text-warning"
                                        : "bg-surface-2 text-muted-foreground"
                                      }`}
                                  >
                                    {item.badge}
                                  </span>
                                )}
                              </>
                            )}
                            {collapsed && item.badge && (
                              <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />
                            )}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </nav>

        {/* User */}
        <div className="border-t border-sidebar-border p-2.5">
          <button className="flex w-full items-center gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-sidebar-accent">
            <div className="relative">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-[13px] font-semibold text-primary">
                {user?.firstName?.[0]}{user?.lastName?.[0] || "PS"}
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-success ring-2 ring-sidebar" />
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1 leading-tight">
                <div className="truncate text-[14px] font-semibold text-sidebar-accent-foreground">
                  {user?.firstName || "Priya"} {user?.lastName || "Sharma"}
                </div>
                <div className="truncate text-[12px] text-muted-foreground">
                  {user?.role || "Senior Lawyer"} · Online
                </div>
              </div>
            )}
            {!collapsed && <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />}
          </button>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Desktop top bar */}
        <div className="hidden md:block">
          <TopBar
            onPalette={() => setPaletteOpen(true)}
            onShortcuts={() => setShortcutsOpen(true)}
          />
        </div>
        {/* Mobile top bar */}
        <MobileTopBar title={mobileTitle} onSearch={() => setPaletteOpen(true)} />
        <StatusBanner
          tone="warning"
          title="Scheduled maintenance"
          description="Document indexing service will restart tonight at 02:00 IST. Uploads may be delayed by up to 90 seconds."
          action={
            <a
              href="/admin/health"
              className="text-sm font-semibold text-foreground underline underline-offset-2"
            >
              View status
            </a>
          }
        />
        <main className="min-h-0 flex-1 overflow-y-auto pb-16 md:pb-0">{children}</main>
        <div className="hidden md:block">
          <StatusFooter />
        </div>
      </div>

      <MobileNav />

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <ShortcutsDialog open={shortcutsOpen} onClose={() => setShortcutsOpen(false)} />
      <ToastHost />
    </div>
  );
}

function MobileTopBar({ title, onSearch }: { title: string; onSearch: () => void }) {
  return (
    <header
      className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-white px-3 md:hidden"
      style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
    >
      <div className="flex h-10 w-10 items-center justify-center">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
          <Scale className="h-4 w-4" />
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[16px] font-semibold leading-tight">{title}</div>
        <div className="truncate text-[12px] text-muted-foreground">StillWorks · Mumbai</div>
      </div>
      <button
        onClick={onSearch}
        aria-label="Search"
        className="flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground active:bg-surface-2"
      >
        <Search className="h-5 w-5" />
      </button>
      <Link
        to="/notifications"
        aria-label="Notifications"
        className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground active:bg-surface-2"
      >
        <Bell className="h-5 w-5" />
        <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground ring-2 ring-white">
          5
        </span>
      </Link>
      <Link
        to="/user-settings"
        aria-label="Profile"
        className="flex h-10 w-10 items-center justify-center rounded-lg active:bg-surface-2"
      >
        <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-[12px] font-semibold text-primary">
          {typeof window !== "undefined" ? localStorage.getItem("sw.user.initials") || "PS" : "PS"}
        </div>
      </Link>
    </header>
  );
}

function TopBar({ onPalette, onShortcuts }: { onPalette: () => void; onShortcuts: () => void }) {
  const [notifOpen, setNotifOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(t);
  }, []);

  return (
    <header className="relative flex h-13 shrink-0 items-center gap-2.5 border-b border-border bg-white px-3 sm:px-4">
      {/* Larger Search Bar - Updated */}
      <button
        onClick={onPalette}
        className="group flex h-12 w-full max-w-[560px] min-w-0 items-center gap-3 rounded-xl border border-border bg-surface px-4 text-[14px] text-muted-foreground transition-all hover:border-border-strong hover:bg-white focus-within:border-primary/40"
      >
        <Search className="h-4 w-4 shrink-0" />
        <span className="truncate max-sm:hidden">Search cases, clients, people, documents…</span>
        <span className="truncate sm:hidden">Search</span>
        <span className="ml-auto hidden items-center gap-1 md:flex">
          <span className="kbd">
            <Command className="h-3 w-3" />
          </span>
          <span className="kbd">K</span>
        </span>
      </button>

      <div className="ml-auto flex items-center gap-2">
        {/* Live indicator */}
        <div className="hidden items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[13px] text-muted-foreground md:flex">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-success/50" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-success" />
          </span>
          <span>Live</span>
          <span className="text-muted-foreground/50">·</span>
          <span className="font-mono tabular-nums">
            {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
          </span>
        </div>

        {/* Quick create */}
        <Popover
          open={createOpen}
          onOpenChange={setCreateOpen}
          align="end"
          trigger={
            <button
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-primary px-3 text-[14px] font-medium text-primary-foreground shadow-sm transition-colors hover:bg-primary/90 sm:px-4"
              aria-label="Quick create"
            >
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Create</span>
            </button>
          }
        >
          <MenuHeader>Create new</MenuHeader>
          <MenuItem icon={Briefcase} label="Case / Matter" />
          <MenuItem icon={UserPlus} label="Client" />
          <MenuItem icon={CheckSquare} label="Task" />
          <MenuItem icon={Calendar} label="Event / Hearing" />
          <MenuItem icon={FileUp} label="Upload document" />
          <MenuDivider />
          <MenuItem icon={Ticket} label="Ticket" />
          <MenuItem icon={MessageSquare} label="Message" />
        </Popover>

        {/* Notifications */}
        <Popover
          open={notifOpen}
          onOpenChange={setNotifOpen}
          align="end"
          width={380}
          trigger={
            <button
              aria-label="Notifications"
              className="relative flex h-10 w-10 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute right-1.5 top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground ring-2 ring-white">
                5
              </span>
            </button>
          }
        >
          <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
            <div className="text-[14px] font-semibold">Notifications</div>
            <button className="text-[13px] text-muted-foreground hover:text-foreground transition-colors">
              Mark all read
            </button>
          </div>
          <ul className="max-h-[380px] overflow-y-auto">
            {NOTIFS.map((n, i) => (
              <li
                key={i}
                className="flex gap-3 border-b border-border/50 px-4 py-3 last:border-b-0 hover:bg-surface-2 transition-colors"
              >
                <n.icon
                  className={`mt-0.5 h-4 w-4 shrink-0 ${n.tone === "danger" ? "text-destructive" : n.tone === "warning" ? "text-warning" : "text-primary"}`}
                />
                <div className="min-w-0 flex-1 text-[13px] leading-snug">
                  <div className="truncate">
                    <span className="font-semibold">{n.who}</span>{" "}
                    <span className="text-muted-foreground">{n.what}</span>
                  </div>
                  <div className="mt-1 text-[12px] text-muted-foreground">{n.when}</div>
                </div>
                {n.unread && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" />}
              </li>
            ))}
          </ul>
          <div className="border-t border-border px-4 py-2.5 text-center">
            <a
              href="/notifications"
              className="text-[13px] font-medium text-primary hover:underline"
            >
              View all notifications
            </a>
          </div>
        </Popover>

        <div className="mx-1 h-5 w-px bg-border" />

        {/* Profile */}
        <Popover
          open={profileOpen}
          onOpenChange={setProfileOpen}
          align="end"
          width={280}
          trigger={
            <button
              aria-label="Profile menu"
              className="flex h-10 items-center gap-2 rounded-lg pl-1 pr-2 text-muted-foreground transition-colors hover:bg-surface-2 hover:text-foreground"
            >
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-[12px] font-semibold text-primary">
                {typeof window !== "undefined" ? localStorage.getItem("sw.user.initials") || "PS" : "PS"}
              </div>
              <ChevronDown className="h-3.5 w-3.5" />
            </button>
          }
        >
          <div className="border-b border-border px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/15 text-[14px] font-semibold text-primary">
                {typeof window !== "undefined" ? localStorage.getItem("sw.user.initials") || "PS" : "PS"}
              </div>
              <div className="min-w-0">
                <div className="truncate text-[14px] font-semibold text-foreground">
                  {typeof window !== "undefined" ? localStorage.getItem("sw.user.name") || "Priya Sharma" : "Priya Sharma"}
                </div>
                <div className="truncate text-[13px] text-muted-foreground">
                  {typeof window !== "undefined" ? localStorage.getItem("sw.user.email") || "priya.sharma@stillworks.law" : "priya.sharma@stillworks.law"}
                </div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center gap-1.5 text-[12px]">
              <span className="rounded-md bg-primary/10 px-2 py-0.5 font-medium text-primary">
                {typeof window !== "undefined" ? localStorage.getItem("sw.user.role") || "Senior Lawyer" : "Senior Lawyer"}
              </span>
              <span className="rounded-md bg-surface-2 px-2 py-0.5 text-muted-foreground">
                Litigation
              </span>
            </div>
          </div>
          <MenuItem icon={UserCircle2} label="My profile" />
          <MenuItem icon={Activity} label="My activity" />
          <MenuItem icon={KeyRound} label="Account & security" />
          <MenuDivider />
          <MenuItem icon={HelpCircle} label="Help & shortcuts" onClick={onShortcuts} />
          <MenuItem icon={LogOut} label="Sign out" />
        </Popover>
      </div>
    </header>
  );
}

const NOTIFS = [
  {
    icon: Bell,
    tone: "danger",
    who: "T-8398",
    what: "is overdue — file interrogatory response",
    when: "2 min ago",
    unread: true,
  },
  {
    icon: MessageSquare,
    tone: "primary",
    who: "Rohan Mehta",
    what: "mentioned you in CS-2041",
    when: "14 min ago",
    unread: true,
  },
  {
    icon: FileText,
    tone: "primary",
    who: "Anika Rao",
    what: "shared Motion_to_Dismiss_v4.docx",
    when: "38 min ago",
    unread: true,
  },
  {
    icon: Ticket,
    tone: "warning",
    who: "TCK-1204",
    what: "SLA breach in 45 min",
    when: "1 hr ago",
    unread: true,
  },
  {
    icon: Calendar,
    tone: "primary",
    who: "Hearing",
    what: "reminder — Kaur v. Meridian tomorrow",
    when: "3 hr ago",
    unread: false,
  },
] as const;

function Popover({
  open,
  onOpenChange,
  trigger,
  children,
  align = "end",
  width = 260,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  trigger: ReactNode;
  children: ReactNode;
  align?: "start" | "end";
  width?: number;
}) {
  const wrapRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) onOpenChange(false);
    };
    const k = (e: KeyboardEvent) => e.key === "Escape" && onOpenChange(false);
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => {
      document.removeEventListener("mousedown", h);
      document.removeEventListener("keydown", k);
    };
  }, [open, onOpenChange]);

  return (
    <div ref={wrapRef} className="relative">
      <div onClick={() => onOpenChange(!open)}>{trigger}</div>
      {open && (
        <div
          className={`absolute top-[calc(100%+8px)] z-40 overflow-hidden rounded-xl border border-border bg-white py-1.5 shadow-xl ${align === "end" ? "right-0" : "left-0"
            }`}
          style={{ width }}
        >
          {children}
        </div>
      )}
    </div>
  );
}

function MenuHeader({ children }: { children: ReactNode }) {
  return (
    <div className="px-4 pb-1.5 pt-2 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground/70">
      {children}
    </div>
  );
}
function MenuDivider() {
  return <div className="my-1 h-px bg-border" />;
}
function MenuItem({
  icon: Icon,
  label,
  hint,
  onClick,
}: {
  icon: any;
  label: string;
  hint?: string;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-2 text-left text-[14px] hover:bg-surface-2 transition-colors"
    >
      <Icon className="h-4 w-4 text-muted-foreground" />
      <span className="flex-1">{label}</span>
      {hint && <span className="kbd">{hint}</span>}
    </button>
  );
}