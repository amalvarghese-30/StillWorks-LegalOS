// src/lib/rbac.tsx
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Permission =
  | "case.view"
  | "case.create"
  | "case.edit"
  | "case.delete"
  | "case.assign"
  | "case.archive"
  | "client.view"
  | "client.create"
  | "client.edit"
  | "client.delete"
  | "client.export"
  | "task.view"
  | "task.create"
  | "task.edit"
  | "task.delete"
  | "task.assign"
  | "task.complete"
  | "task.comment"
  | "document.view"
  | "document.upload"
  | "document.edit"
  | "document.delete"
  | "document.share"
  | "document.approve"
  | "ticket.view"
  | "ticket.create"
  | "ticket.resolve"
  | "ticket.escalate"
  | "approval.view"
  | "approval.approve"
  | "approval.reject"
  | "employee.view"
  | "employee.create"
  | "employee.edit"
  | "employee.delete"
  | "employee.permissions"
  | "department.manage"
  | "role.manage"
  | "team.manage"
  | "billing.view"
  | "billing.create"
  | "billing.approve"
  | "report.view"
  | "report.export"
  | "audit.view"
  | "audit.export"
  | "integration.manage"
  | "backup.manage"
  | "health.view"
  | "email.manage"
  | "settings.manage"
  | "system.admin"
  | "chat.view"
  | "chat.send"
  | "calendar.view"
  | "calendar.create"
  | "calendar.edit"
  | "calendar.delete"
  | "hearing.view"
  | "hearing.create"
  | "hearing.edit"
  | "hearing.delete"
  | "hearing.assign"
  | "hearing.complete"
  | "hearing.uploadOrder"
  | "hearing.viewConfidential";

export type RoleKey =
  | "super_admin"
  | "admin"
  | "senior_lawyer"
  | "lawyer"
  | "junior_lawyer"
  | "legal_associate"
  | "doc_executive"
  | "receptionist"
  | "accountant";

export type WidgetKey =
  | "priority-queue"
  | "my-cases"
  | "my-tasks"
  | "my-hearings"
  | "team-workload"
  | "firm-performance"
  | "department-performance"
  | "case-stats"
  | "task-analytics"
  | "capacity"
  | "pending-approvals"
  | "security-alerts"
  | "audit-activity"
  | "storage"
  | "logins"
  | "system-health"
  | "notif-summary"
  | "live-activity"
  | "documents-queue"
  | "ocr-queue"
  | "invoices"
  | "expenses"
  | "collections"
  | "visitors"
  | "calls"
  | "appointments"
  | "front-desk";

export type RoleConfig = {
  key: RoleKey;
  name: string;
  short: string;
  description: string;
  color: string; // tailwind class fragment for badge tone
  defaultRoute: string;
  permissions: Permission[] | "*";
  nav: {
    hidden?: string[]; // hidden route prefixes
  };
  widgets: WidgetKey[];
  quickActions: { label: string; to: string; icon?: string }[];
  shortcuts: { keys: string; label: string }[];
  greeting: string;
};

const ALL: Permission[] = [
  "case.view",
  "case.create",
  "case.edit",
  "case.delete",
  "case.assign",
  "case.archive",
  "client.view",
  "client.create",
  "client.edit",
  "client.delete",
  "client.export",
  "task.view",
  "task.create",
  "task.edit",
  "task.delete",
  "task.assign",
  "task.complete",
  "task.comment",
  "document.view",
  "document.upload",
  "document.edit",
  "document.delete",
  "document.share",
  "document.approve",
  "ticket.view",
  "ticket.create",
  "ticket.resolve",
  "ticket.escalate",
  "approval.view",
  "approval.approve",
  "approval.reject",
  "employee.view",
  "employee.create",
  "employee.edit",
  "employee.delete",
  "employee.permissions",
  "department.manage",
  "role.manage",
  "team.manage",
  "billing.view",
  "billing.create",
  "billing.approve",
  "report.view",
  "report.export",
  "audit.view",
  "audit.export",
  "integration.manage",
  "backup.manage",
  "health.view",
  "email.manage",
  "settings.manage",
  "system.admin",
  "chat.view",
  "chat.send",
  "calendar.view",
  "calendar.create",
  "calendar.edit",
  "calendar.delete",
  "hearing.view",
  "hearing.create",
  "hearing.edit",
  "hearing.delete",
  "hearing.assign",
  "hearing.complete",
  "hearing.uploadOrder",
  "hearing.viewConfidential",
];

export const ROLES: Record<RoleKey, RoleConfig> = {
  super_admin: {
    key: "super_admin",
    name: "Super Administrator",
    short: "Super Admin",
    description: "Unrestricted access to every workspace and configuration.",
    color: "bg-destructive/15 text-destructive",
    defaultRoute: "/executive",
    permissions: "*",
    nav: {},
    widgets: [
      "firm-performance",
      "department-performance",
      "system-health",
      "security-alerts",
      "audit-activity",
      "storage",
      "logins",
      "notif-summary",
      "live-activity",
      "pending-approvals",
      "capacity",
      "case-stats",
    ],
    quickActions: [
      { label: "New employee", to: "/employees/new" },
      { label: "New case", to: "/cases/new" },
      { label: "Audit log", to: "/audit" },
      { label: "System health", to: "/admin/health" },
    ],
    shortcuts: [
      { keys: "G E", label: "Executive dashboard" },
      { keys: "G A", label: "Audit log" },
      { keys: "G H", label: "System health" },
    ],
    greeting: "Firmwide overview",
  },
  admin: {
    key: "admin",
    name: "Administrator",
    short: "Admin",
    description: "Manage employees, departments, integrations and firmwide policies.",
    color: "bg-primary/15 text-primary",
    defaultRoute: "/executive",
    permissions: ALL.filter((p) => !["system.admin"].includes(p)),
    nav: {},
    widgets: [
      "firm-performance",
      "department-performance",
      "pending-approvals",
      "capacity",
      "case-stats",
      "storage",
      "logins",
      "notif-summary",
      "live-activity",
      "audit-activity",
    ],
    quickActions: [
      { label: "New employee", to: "/employees/new" },
      { label: "New client", to: "/clients/new" },
      { label: "Approvals", to: "/approvals" },
      { label: "Reports", to: "/reports" },
    ],
    shortcuts: [
      { keys: "G E", label: "Executive dashboard" },
      { keys: "G P", label: "Approvals" },
    ],
    greeting: "Operations command",
  },
  senior_lawyer: {
    key: "senior_lawyer",
    name: "Senior Lawyer",
    short: "Senior Lawyer",
    description: "Lead matters, approve documents and assign case teams.",
    color: "bg-info/15 text-info",
    defaultRoute: "/",
    permissions: [
      "case.view",
      "case.create",
      "case.edit",
      "case.assign",
      "case.archive",
      "client.view",
      "client.create",
      "client.edit",
      "client.export",
      "task.view",
      "task.create",
      "task.edit",
      "task.assign",
      "task.complete",
      "task.comment",
      "document.view",
      "document.upload",
      "document.edit",
      "document.share",
      "document.approve",
      "ticket.view",
      "ticket.create",
      "ticket.resolve",
      "approval.view",
      "approval.approve",
      "approval.reject",
      "employee.view",
      "team.manage",
      "billing.view",
      "report.view",
      "report.export",
      "chat.view",
      "chat.send",
      "calendar.view",
      "calendar.create",
      "calendar.edit",
      "calendar.delete",
      "audit.view",
      "hearing.view",
      "hearing.create",
      "hearing.edit",
      "hearing.assign",
      "hearing.complete",
      "hearing.uploadOrder",
      "hearing.viewConfidential",
    ],
    nav: { hidden: ["/admin/backup", "/admin/health", "/admin/email", "/admin/integrations"] },
    widgets: [
      "priority-queue",
      "my-cases",
      "my-tasks",
      "my-hearings",
      "team-workload",
      "pending-approvals",
      "case-stats",
      "live-activity",
    ],
    quickActions: [
      { label: "New case", to: "/cases/new" },
      { label: "New client", to: "/clients/new" },
      { label: "Approvals", to: "/approvals" },
      { label: "My cases", to: "/cases" },
    ],
    shortcuts: [
      { keys: "G C", label: "Cases" },
      { keys: "G T", label: "Tasks" },
      { keys: "G P", label: "Approvals" },
    ],
    greeting: "Today's priorities",
  },
  lawyer: {
    key: "lawyer",
    name: "Lawyer",
    short: "Lawyer",
    description: "Handle assigned cases, draft filings, log time.",
    color: "bg-success/15 text-success",
    defaultRoute: "/",
    permissions: [
      "case.view",
      "case.edit",
      "client.view",
      "client.edit",
      "task.view",
      "task.create",
      "task.edit",
      "task.complete",
      "task.comment",
      "document.view",
      "document.upload",
      "document.edit",
      "document.share",
      "ticket.view",
      "ticket.create",
      "approval.view",
      "chat.view",
      "chat.send",
      "calendar.view",
      "calendar.create",
      "calendar.edit",
      "report.view",
      "billing.view",
      "hearing.view",
      "hearing.edit",
      "hearing.complete",
    ],
    nav: {
      hidden: [
        "/administration",
        "/admin/backup",
        "/admin/health",
        "/admin/email",
        "/admin/integrations",
        "/admin/roles",
        "/admin/teams",
        "/audit",
      ],
    },
    widgets: [
      "priority-queue",
      "my-cases",
      "my-tasks",
      "my-hearings",
      "live-activity",
      "notif-summary",
    ],
    quickActions: [
      { label: "New task", to: "/tasks" },
      { label: "Upload document", to: "/documents" },
      { label: "New ticket", to: "/tickets" },
    ],
    shortcuts: [
      { keys: "G C", label: "My cases" },
      { keys: "G T", label: "My tasks" },
      { keys: "G D", label: "Dashboard" },
    ],
    greeting: "Your workspace",
  },
  junior_lawyer: {
    key: "junior_lawyer",
    name: "Junior Lawyer",
    short: "Junior Lawyer",
    description: "Support senior counsel — research, drafting, task execution.",
    color: "bg-info/15 text-info",
    defaultRoute: "/",
    permissions: [
      "case.view",
      "client.view",
      "task.view",
      "task.edit",
      "task.complete",
      "task.comment",
      "document.view",
      "document.upload",
      "ticket.view",
      "ticket.create",
      "chat.view",
      "chat.send",
      "calendar.view",
      "calendar.create",
      "hearing.view",
    ],
    nav: {
      hidden: [
        "/administration",
        "/admin",
        "/admin/backup",
        "/admin/health",
        "/admin/email",
        "/admin/integrations",
        "/admin/roles",
        "/admin/teams",
        "/audit",
        "/employees",
        "/departments",
        "/reports",
      ],
    },
    widgets: ["my-tasks", "my-cases", "live-activity", "notif-summary"],
    quickActions: [
      { label: "My tasks", to: "/tasks" },
      { label: "Upload document", to: "/documents" },
    ],
    shortcuts: [
      { keys: "G T", label: "My tasks" },
      { keys: "G C", label: "My cases" },
    ],
    greeting: "Assigned work",
  },
  legal_associate: {
    key: "legal_associate",
    name: "Legal Associate",
    short: "Associate",
    description: "Cross-team support: research, filings, coordination.",
    color: "bg-warning/15 text-warning",
    defaultRoute: "/",
    permissions: [
      "case.view",
      "client.view",
      "task.view",
      "task.edit",
      "task.create",
      "task.complete",
      "task.comment",
      "document.view",
      "document.upload",
      "document.share",
      "chat.view",
      "chat.send",
      "calendar.view",
      "calendar.create",
      "report.view",
      "hearing.view",
    ],
    nav: { hidden: ["/administration", "/admin", "/audit", "/employees", "/departments"] },
    widgets: ["my-tasks", "priority-queue", "live-activity", "notif-summary"],
    quickActions: [
      { label: "New task", to: "/tasks" },
      { label: "Upload document", to: "/documents" },
    ],
    shortcuts: [{ keys: "G T", label: "Tasks" }],
    greeting: "Coordination hub",
  },
  doc_executive: {
    key: "doc_executive",
    name: "Documentation Executive",
    short: "Doc Executive",
    description: "Own the document lifecycle — intake, indexing, versioning, archival.",
    color: "bg-primary/15 text-primary",
    defaultRoute: "/documents",
    permissions: [
      "document.view",
      "document.upload",
      "document.edit",
      "document.delete",
      "document.share",
      "case.view",
      "client.view",
      "chat.view",
      "chat.send",
      "calendar.view",
      "report.view",
    ],
    nav: {
      hidden: [
        "/administration",
        "/admin",
        "/audit",
        "/employees",
        "/departments",
        "/tickets",
        "/reports",
      ],
    },
    widgets: ["documents-queue", "ocr-queue", "storage", "live-activity", "notif-summary"],
    quickActions: [
      { label: "Upload document", to: "/documents" },
      { label: "Storage", to: "/storage" },
      { label: "Compare versions", to: "/documents/compare" },
    ],
    shortcuts: [
      { keys: "G F", label: "Documents" },
      { keys: "G S", label: "Storage" },
    ],
    greeting: "Document operations",
  },
  receptionist: {
    key: "receptionist",
    name: "Receptionist",
    short: "Reception",
    description: "Front-desk: visitors, calls, appointments, courier logs.",
    color: "bg-info/15 text-info",
    defaultRoute: "/",
    permissions: [
      "client.view",
      "client.create",
      "calendar.view",
      "calendar.create",
      "chat.view",
      "chat.send",
      "ticket.view",
      "ticket.create",
    ],
    nav: {
      hidden: [
        "/administration",
        "/admin",
        "/audit",
        "/employees",
        "/departments",
        "/reports",
        "/documents",
        "/tasks",
        "/cases",
      ],
    },
    widgets: ["visitors", "calls", "appointments", "front-desk", "notif-summary"],
    quickActions: [
      { label: "Register visitor", to: "/clients/new" },
      { label: "Book appointment", to: "/calendar" },
    ],
    shortcuts: [{ keys: "G V", label: "Front desk" }],
    greeting: "Front desk",
  },
  accountant: {
    key: "accountant",
    name: "Accountant",
    short: "Accountant",
    description: "Billing, invoicing, expenses, collections, financial reports.",
    color: "bg-success/15 text-success",
    defaultRoute: "/",
    permissions: [
      "billing.view",
      "billing.create",
      "billing.approve",
      "client.view",
      "case.view",
      "report.view",
      "report.export",
      "chat.view",
      "chat.send",
      "calendar.view",
    ],
    nav: {
      hidden: [
        "/administration",
        "/admin",
        "/audit",
        "/employees",
        "/departments",
        "/documents",
        "/tasks",
        "/tickets",
      ],
    },
    widgets: ["invoices", "expenses", "collections", "live-activity", "notif-summary"],
    quickActions: [
      { label: "New invoice", to: "/reports" },
      { label: "Collections", to: "/reports" },
    ],
    shortcuts: [{ keys: "G B", label: "Billing" }],
    greeting: "Billing & finance",
  },
};

const STORAGE_KEY = "sw.role";

type Ctx = {
  role: RoleConfig;
  setRole: (k: RoleKey) => void;
  can: (p: Permission) => boolean;
  reason: (p: Permission) => string;
};

const RoleContext = createContext<Ctx | null>(null);

export function RoleProvider({ children }: { children: ReactNode }) {
  const [roleKey, setRoleKey] = useState<RoleKey>("senior_lawyer");
  useEffect(() => {
    try {
      const s = localStorage.getItem(STORAGE_KEY) as RoleKey | null;
      if (s && ROLES[s]) setRoleKey(s);
    } catch { }
  }, []);
  const setRole = useCallback((k: RoleKey) => {
    setRoleKey(k);
    try {
      localStorage.setItem(STORAGE_KEY, k);
    } catch { }
  }, []);
  const role = ROLES[roleKey];
  const can = useCallback(
    (p: Permission) => role.permissions === "*" || role.permissions.includes(p),
    [role],
  );
  const reason = useCallback(
    (p: Permission) => (can(p) ? "" : `Requires "${p}" — not granted to ${role.short}.`),
    [role, can],
  );
  const value = useMemo(() => ({ role, setRole, can, reason }), [role, setRole, can, reason]);
  return <RoleContext.Provider value={value}>{children}</RoleContext.Provider>;
}

export function useRole() {
  const c = useContext(RoleContext);
  if (!c) throw new Error("useRole must be used inside <RoleProvider>");
  return c;
}
export function useCan(p: Permission) {
  return useRole().can(p);
}

export function Can({
  perm,
  children,
  fallback = null,
}: {
  perm: Permission;
  children: ReactNode;
  fallback?: ReactNode;
}) {
  const can = useCan(perm);
  return <>{can ? children : fallback}</>;
}

export function PermissionButton({
  perm,
  children,
  className = "",
  onClick,
  type = "button",
  ...rest
}: {
  perm: Permission;
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  type?: "button" | "submit";
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  const { can, reason } = useRole();
  const allowed = can(perm);
  return (
    <button
      type={type}
      onClick={allowed ? onClick : undefined}
      aria-disabled={!allowed}
      title={allowed ? undefined : reason(perm)}
      className={`${className} ${!allowed ? "cursor-not-allowed opacity-50" : ""}`}
      {...rest}
    >
      {children}
    </button>
  );
}