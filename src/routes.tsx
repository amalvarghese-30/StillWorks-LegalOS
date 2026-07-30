// src/routes.tsx
import { type RouteObject } from "react-router-dom";
import { lazy } from "react";
import EditClientPage from "./routes/clients.$id.edit";
import AdminDashboard from "./routes/admin-dashboard";
// Route components are lazy-loaded for code-splitting.
// Each route file exports default a page component.

const Dashboard = lazy(() => import("./routes/index"));
const ActivityPage = lazy(() => import("./routes/activity"));
const AdministrationPage = lazy(() => import("./routes/administration"));
// [FUTURE] AI Workspace — import AIPage from "./routes/ai";
const ApprovalsPage = lazy(() => import("./routes/approvals"));
const AuditPage = lazy(() => import("./routes/audit"));
const CalendarPage = lazy(() => import("./routes/calendar"));
const CasesPage = lazy(() => import("./routes/cases"));
const NewCasePage = lazy(() => import("./routes/cases.new"));
const CaseDetailPage = lazy(() => import("./routes/cases.$id"));
// [FUTURE] Release Center — import ChangelogPage from "./routes/changelog";
const ChatPage = lazy(() => import("./routes/chat"));
const ClientsPage = lazy(() => import("./routes/clients"));
const NewClientPage = lazy(() => import("./routes/clients.new"));
const ClientDetailPage = lazy(() => import("./routes/clients.$id"));
const DepartmentsPage = lazy(() => import("./routes/departments"));
// [FUTURE] Device Management — import DevicesPage from "./routes/devices";
const DocumentsPage = lazy(() => import("./routes/documents"));
const DocumentsComparePage = lazy(() => import("./routes/documents.compare"));
const EmployeesPage = lazy(() => import("./routes/employees"));
const NewEmployeePage = lazy(() => import("./routes/employees.new"));
const EmployeeDetailPage = lazy(() => import("./routes/employees.$id"));
// [FUTURE] Executive Dashboard — import ExecutivePage from "./routes/executive";
const ForgotPasswordPage = lazy(() => import("./routes/forgot-password"));
// [FUTURE] Knowledge Graph — import GraphPage from "./routes/graph";
const HelpPage = lazy(() => import("./routes/help"));
const LoginPage = lazy(() => import("./routes/login"));
const NotificationsPage = lazy(() => import("./routes/notifications"));
const PrintPage = lazy(() => import("./routes/print"));
const PrintCasePage = lazy(() => import("./routes/print.case.$id"));
const ReportsPage = lazy(() => import("./routes/reports"));
const ResetPasswordPage = lazy(() => import("./routes/reset-password"));
const SettingsPage = lazy(() => import("./routes/settings"));
const StoragePage = lazy(() => import("./routes/storage"));
const TasksPage = lazy(() => import("./routes/tasks"));
const TicketsPage = lazy(() => import("./routes/tickets"));
const UserSettingsPage = lazy(() => import("./routes/user-settings"));
// [FUTURE] Workflows — import WorkflowsPage from "./routes/workflows";
const HearingsPage = lazy(() => import("./routes/hearings"));
const Error403Page = lazy(() => import("./routes/errors.403"));
const Error404Page = lazy(() => import("./routes/errors.404"));
const Error500Page = lazy(() => import("./routes/errors.500"));
const ErrorMaintenancePage = lazy(() => import("./routes/errors.maintenance"));
const AdminBackupPage = lazy(() => import("./routes/admin.backup"));
const AdminCollaborationPage = lazy(() => import("./routes/admin.collaboration"));
const AdminEmailPage = lazy(() => import("./routes/admin.email"));
const AdminHealthPage = lazy(() => import("./routes/admin.health"));
const AdminIntegrationsPage = lazy(() => import("./routes/admin.integrations"));
const AdminRolesPage = lazy(() => import("./routes/admin.roles"));
const AdminTeamsPage = lazy(() => import("./routes/admin.teams"));

// NEW - Admin Dashboard
const AdminDashboard = lazy(() => import("./routes/admin-dashboard"));

export const routes: RouteObject[] = [
  { index: true, Component: Dashboard },
  { path: "activity", Component: ActivityPage },
  { path: "administration", Component: AdministrationPage },
  { path: "admin-dashboard", Component: AdminDashboard },
  { path: "admin-dashboard/*", Component: AdminDashboard },
  // [FUTURE] { path: "ai", Component: AIPage },
  { path: "approvals", Component: ApprovalsPage },
  { path: "audit", Component: AuditPage },
  { path: "calendar", Component: CalendarPage },
  { path: "cases", Component: CasesPage },
  { path: "cases/new", Component: NewCasePage },
  { path: "cases/:id", Component: CaseDetailPage },
  // [FUTURE] { path: "changelog", Component: ChangelogPage },
  { path: "chat", Component: ChatPage },
  { path: "clients", Component: ClientsPage },
  { path: "clients/new", Component: NewClientPage },
  { path: "clients/:id", Component: ClientDetailPage },
  { path: "clients/:id/edit", Component: EditClientPage },
  { path: "departments", Component: DepartmentsPage },
  // [FUTURE] { path: "devices", Component: DevicesPage },
  { path: "documents", Component: DocumentsPage },
  { path: "documents/compare", Component: DocumentsComparePage },
  { path: "employees", Component: EmployeesPage },
  { path: "employees/new", Component: NewEmployeePage },
  { path: "employees/:id", Component: EmployeeDetailPage },
  // [FUTURE] { path: "executive", Component: ExecutivePage },
  { path: "forgot-password", Component: ForgotPasswordPage },
  // [FUTURE] { path: "graph", Component: GraphPage },
  { path: "help", Component: HelpPage },
  { path: "login", Component: LoginPage },
  { path: "notifications", Component: NotificationsPage },
  { path: "print", Component: PrintPage },
  { path: "print/case/:id", Component: PrintCasePage },
  { path: "reports", Component: ReportsPage },
  { path: "reset-password", Component: ResetPasswordPage },
  { path: "settings", Component: SettingsPage },
  { path: "storage", Component: StoragePage },
  { path: "tasks", Component: TasksPage },
  { path: "tickets", Component: TicketsPage },
  { path: "user-settings", Component: UserSettingsPage },
  // [FUTURE] { path: "workflows", Component: WorkflowsPage },
  { path: "hearings", Component: HearingsPage },
  { path: "errors/403", Component: Error403Page },
  { path: "errors/404", Component: Error404Page },
  { path: "errors/500", Component: Error500Page },
  { path: "errors/maintenance", Component: ErrorMaintenancePage },
  { path: "admin/backup", Component: AdminBackupPage },
  { path: "admin/collaboration", Component: AdminCollaborationPage },
  { path: "admin/email", Component: AdminEmailPage },
  { path: "admin/health", Component: AdminHealthPage },
  { path: "admin/integrations", Component: AdminIntegrationsPage },
  { path: "admin/roles", Component: AdminRolesPage },
  { path: "admin/teams", Component: AdminTeamsPage },
  // NEW - Admin Dashboard Route
  { path: "admin-dashboard", Component: AdminDashboard },
];