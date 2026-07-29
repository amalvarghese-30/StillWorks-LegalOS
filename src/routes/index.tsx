// src/routes/index.tsx
// Redesigned Dashboard - Legal Workspace UX
// Complete rewrite based on the UX redesign specification

import { Link } from "react-router-dom";
import { useState } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  Bell,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  ChevronRight,
  Circle,
  Clock,
  FileText,
  Gavel,
  MessageSquare,
  Plus,
  Search,
  Upload,
  User,
  UserPlus,
  Users,
  Video,
  Scale,
  DollarSign,
  FileCheck,
  TrendingUp,
  AlertCircle,
  ChevronDown,
} from "lucide-react";
import { Avatar, Badge, Btn, PageHeader } from "@/components/page";
import { useDashboard } from "@/lib/dashboard";
import { useAuth } from "@/lib/auth";
import { Skeleton } from "@/components/enterprise";

// ============================================================
// MAIN DASHBOARD COMPONENT
// ============================================================

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const {
    data,
    loading: dashboardLoading,
    error,
    refresh,
  } = useDashboard();

  const [showPerformance, setShowPerformance] = useState(false);

  // Show loading state
  if (authLoading || dashboardLoading) {
    return <DashboardSkeleton />;
  }

  // Show error state
  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <div className="text-center max-w-md">
          <AlertTriangle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Could not load your dashboard</h3>
          <p className="text-muted-foreground mb-4">We're having trouble connecting. Please try again.</p>
          <Btn variant="primary" onClick={refresh}>Try Again</Btn>
        </div>
      </div>
    );
  }

  // No data yet
  if (!data) {
    return <DashboardSkeleton />;
  }

  // Mock data for sections that need real data
  const todayTasks = [
    { id: "T-1", title: "Draft Sale Agreement", case: "ABC Builders vs CIDCO", priority: "High", due: "Today", done: true, timeRemaining: "2 hours" },
    { id: "T-2", title: "Review Affidavit", case: "Kaur v. Meridian Holdings", priority: "High", due: "Today 2:30 PM", done: false, timeRemaining: "", warning: "Missing signatures" },
    { id: "T-3", title: "Client Meeting: ABC Builders", case: "ABC Builders vs CIDCO", priority: "Medium", due: "Today 11:00 AM", done: false, timeRemaining: "", location: "Office · Conference Room 4" },
    { id: "T-4", title: "Upload Property Documents", case: "CIDCO Transfer Case", priority: "High", due: "Today", done: false, timeRemaining: "" },
  ];

  const todayHearings = [
    {
      id: "H-1",
      time: "09:30",
      court: "Bombay High Court",
      room: "Court 14",
      case: "Kaur v. Meridian Holdings",
      judge: "Justice Mehta",
      status: "Prepared",
      statusTone: "success" as const,
      missingDocs: false,
      isVirtual: false,
    },
    {
      id: "H-2",
      time: "11:00",
      court: "District Court",
      room: "Court Room 2",
      case: "State v. Ramanathan",
      judge: "Justice Kapoor",
      status: "Missing Documents",
      statusTone: "danger" as const,
      missingDocs: true,
      missingList: "Affidavit, Property Documents",
      isVirtual: false,
    },
    {
      id: "H-3",
      time: "02:30",
      court: "City Civil Court",
      room: "Court 7",
      case: "ABC Builders vs CIDCO",
      judge: "Justice Desai",
      status: "Ready",
      statusTone: "success" as const,
      missingDocs: false,
      isVirtual: true,
      virtualUrl: "https://zoom.us/j/123456789",
    },
  ];

  const recentActivity = [
    { id: "A-1", actor: "Rahul Shah", action: "uploaded 2 documents to", target: "Kaur v. Meridian Holdings", time: "12 minutes ago", icon: FileText },
    { id: "A-2", actor: "Sneha Patel", action: "requested agreement copy from", target: "ABC Builders vs CIDCO", time: "38 minutes ago", icon: MessageSquare },
    { id: "A-3", actor: "ABC Builders", action: "replied to email", target: "Sharma Family Trust", time: "1 hour ago", icon: Users },
    { id: "A-4", actor: "System", action: "scheduled new hearing for", target: "Patel Property Deal", time: "2 hours ago", icon: Gavel },
  ];

  const attentionCases = [
    { id: "C-1", title: "ABC Builders vs CIDCO", problem: "Court tomorrow · Missing property documents", urgency: "critical", time: "12 hours remaining", action: "Upload Documents" },
    { id: "C-2", title: "Sharma Family Trust", problem: "Waiting for approval · 3 days overdue", urgency: "warning", time: "Overdue", action: "Approve" },
    { id: "C-3", title: "Patel Property Deal", problem: "Payment overdue · ₹2,50,000", urgency: "warning", time: "5 days overdue", action: "Send Reminder" },
  ];

  const quickActions = [
    { label: "New Case", icon: Briefcase, to: "/cases/new", color: "primary" },
    { label: "New Client", icon: UserPlus, to: "/clients/new", color: "blue" },
    { label: "Upload Document", icon: Upload, to: "/documents", color: "green" },
    { label: "Schedule Hearing", icon: Gavel, to: "/calendar", color: "purple" },
    { label: "Create Invoice", icon: DollarSign, to: "/reports", color: "amber" },
    { label: "Generate Draft", icon: FileText, to: "/ai", color: "indigo" },
    { label: "Legal AI Assistant", icon: Scale, to: "/ai", color: "violet" },
  ];

  const performanceMetrics = [
    { label: "Billable Hours", value: "142", unit: "h" },
    { label: "Revenue", value: "₹18.4L", unit: "" },
    { label: "Open Cases", value: "47", unit: "" },
    { label: "Collection Rate", value: "87%", unit: "" },
    { label: "Pending Bills", value: "32", unit: "" },
    { label: "Case Closure Rate", value: "68%", unit: "" },
  ];

  const greeting = data.greeting || "Good Morning";
  const firstName = user?.firstName || "Priya";

  return (
    <div className="min-h-full bg-[#F8FAFC] px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl">

        {/* ============================================================
            SECTION 1: GREETING
            ============================================================ */}
        <section className="mb-6">
          <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
            {greeting}, {firstName}
          </h1>
          <p className="mt-1 text-sm text-gray-500 md:text-base">
            Today: <span className="font-medium text-gray-700">5 tasks</span> ·{" "}
            <span className="font-medium text-gray-700">2 hearings</span> ·{" "}
            <span className="font-medium text-gray-700">3 documents</span> ·{" "}
            <span className="font-medium text-gray-700">1 meeting</span>
          </p>
        </section>

        {/* ============================================================
            SECTION 2: TODAY'S WORK (LARGEST SECTION)
            ============================================================ */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              Today's Work
            </h2>
            <Link to="/tasks" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-2">
            {todayTasks.map((task) => (
              <TaskItem key={task.id} task={task} />
            ))}
          </div>
        </section>

        {/* ============================================================
            SECTION 3: TWO-COLUMN LAYOUT (Hearings + Activity)
            ============================================================ */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 mb-6">

          {/* LEFT: Today's Hearings */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <Gavel className="h-5 w-5 text-indigo-600" />
                Today's Hearings
              </h2>
              <Link to="/calendar" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                Full Calendar <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-3">
              {todayHearings.map((hearing) => (
                <HearingItem key={hearing.id} hearing={hearing} />
              ))}
            </div>
          </section>

          {/* RIGHT: Recent Activity */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                Recent Activity
              </h2>
              <Link to="/activity" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
                View all <ChevronRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="space-y-2">
              {recentActivity.map((activity) => (
                <ActivityItem key={activity.id} activity={activity} />
              ))}
            </div>
          </section>
        </div>

        {/* ============================================================
            SECTION 4: QUICK ACTIONS
            ============================================================ */}
        <section className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Plus className="h-5 w-5 text-blue-600" />
            Quick Actions
          </h2>

          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
            {quickActions.map((action) => (
              <QuickAction key={action.label} action={action} />
            ))}
          </div>
        </section>

        {/* ============================================================
            SECTION 5: CASES NEEDING ATTENTION
            ============================================================ */}
        <section className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-amber-600" />
              Cases Needing Attention
            </h2>
            <Link to="/cases" className="text-sm text-blue-600 hover:text-blue-800 flex items-center gap-1">
              View all <ChevronRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="space-y-2">
            {attentionCases.map((item) => (
              <AttentionItem key={item.id} item={item} />
            ))}
          </div>
        </section>

        {/* ============================================================
            SECTION 6: FIRM PERFORMANCE (COLLAPSIBLE)
            ============================================================ */}
        <section>
          <button
            onClick={() => setShowPerformance(!showPerformance)}
            className="flex items-center justify-between w-full p-3 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors"
          >
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-gray-500" />
              <span className="font-medium text-gray-700">Firm Performance</span>
              <Badge tone="neutral" className="ml-2">Partners only</Badge>
            </div>
            <ChevronDown className={`h-5 w-5 text-gray-400 transition-transform ${showPerformance ? 'rotate-180' : ''}`} />
          </button>

          {showPerformance && (
            <div className="mt-3 p-4 bg-white rounded-lg border border-gray-200">
              <div className="grid grid-cols-3 gap-4 md:grid-cols-6">
                {performanceMetrics.map((metric) => (
                  <div key={metric.label} className="text-center">
                    <div className="text-xl font-bold text-gray-900">{metric.value}</div>
                    <div className="text-xs text-gray-500">{metric.label}</div>
                    {metric.unit && <div className="text-xs text-gray-400">{metric.unit}</div>}
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-gray-100 text-right">
                <Link to="/reports" className="text-sm text-blue-600 hover:text-blue-800">
                  View full report →
                </Link>
              </div>
            </div>
          )}
        </section>

      </div>
    </div>
  );
}

// ============================================================
// SUB-COMPONENTS
// ============================================================

// ---------- TASK ITEM ----------
interface TaskItemProps {
  task: {
    id: string;
    title: string;
    case: string;
    priority: string;
    due: string;
    done: boolean;
    timeRemaining: string;
    warning?: string;
    location?: string;
  };
}

function TaskItem({ task }: TaskItemProps) {
  const [done, setDone] = useState(task.done);

  const priorityColors = {
    High: "bg-red-100 text-red-700",
    Medium: "bg-amber-100 text-amber-700",
    Low: "bg-gray-100 text-gray-600",
  };

  return (
    <div className={`p-3 bg-white rounded-lg border ${done ? 'border-gray-200 opacity-75' : 'border-gray-200 hover:border-blue-300'} transition-all`}>
      <div className="flex items-start gap-3">
        {/* Checkbox */}
        <button
          onClick={() => setDone(!done)}
          className="mt-0.5 flex-shrink-0"
        >
          {done ? (
            <CheckCircle2 className="h-5 w-5 text-green-600" />
          ) : (
            <Circle className="h-5 w-5 text-gray-400 hover:text-blue-500" />
          )}
        </button>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-start flex-wrap gap-2">
            <span className={`font-medium ${done ? 'line-through text-gray-500' : 'text-gray-900'}`}>
              {task.title}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${priorityColors[task.priority as keyof typeof priorityColors]}`}>
              {task.priority}
            </span>
            {task.due && (
              <span className={`text-xs font-medium ${task.due.includes('Today') ? 'text-blue-600' : 'text-gray-500'}`}>
                ⏰ {task.due}
              </span>
            )}
          </div>

          <div className="text-sm text-gray-500 mt-0.5">
            {task.case}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs">
            {task.timeRemaining && (
              <span className="text-gray-500">⏱️ {task.timeRemaining}</span>
            )}
            {task.warning && (
              <span className="text-amber-600 font-medium">⚠️ {task.warning}</span>
            )}
            {task.location && (
              <span className="text-gray-400">📍 {task.location}</span>
            )}
          </div>
        </div>

        {/* Action buttons */}
        <div className="flex-shrink-0 flex items-center gap-1 opacity-0 group-hover:opacity-100">
          {!done && (
            <button className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50">
              Start
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------- HEARING ITEM ----------
interface HearingItemProps {
  hearing: {
    id: string;
    time: string;
    court: string;
    room: string;
    case: string;
    judge: string;
    status: string;
    statusTone: "success" | "danger" | "warning" | "info" | "neutral";
    missingDocs: boolean;
    missingList?: string;
    isVirtual: boolean;
    virtualUrl?: string;
  };
}

function HearingItem({ hearing }: HearingItemProps) {
  const statusColors = {
    success: "bg-green-100 text-green-700",
    danger: "bg-red-100 text-red-700",
    warning: "bg-amber-100 text-amber-700",
    info: "bg-blue-100 text-blue-700",
    neutral: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="p-3 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all">
      <div className="flex items-start gap-4">
        {/* Time */}
        <div className="flex-shrink-0 w-16 text-center">
          <div className="text-lg font-bold text-gray-900">{hearing.time}</div>
          <div className="text-xs text-gray-400">{hearing.room}</div>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2">
            <span className="font-medium text-gray-900">{hearing.case}</span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusColors[hearing.statusTone]}`}>
              {hearing.status}
            </span>
          </div>

          <div className="text-sm text-gray-500 mt-0.5">
            {hearing.court} · {hearing.judge}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-1.5 text-xs">
            {hearing.missingDocs && (
              <span className="text-red-600 font-medium">⚠️ Missing: {hearing.missingList}</span>
            )}
            {hearing.isVirtual && (
              <a
                href={hearing.virtualUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
              >
                <Video className="h-3 w-3" /> Join Meeting
              </a>
            )}
            {!hearing.missingDocs && !hearing.isVirtual && (
              <span className="text-gray-400">✅ Documents ready</span>
            )}
          </div>
        </div>

        {/* Actions */}
        <div className="flex-shrink-0 flex items-center gap-1">
          <button className="text-xs text-blue-600 hover:text-blue-800 px-2 py-1 rounded hover:bg-blue-50">
            Prepare
          </button>
          <button className="text-xs text-gray-500 hover:text-gray-700 px-2 py-1 rounded hover:bg-gray-50">
            Details
          </button>
        </div>
      </div>
    </div>
  );
}

// ---------- ACTIVITY ITEM ----------
interface ActivityItemProps {
  activity: {
    id: string;
    actor: string;
    action: string;
    target: string;
    time: string;
    icon: React.ElementType;
  };
}

function ActivityItem({ activity }: ActivityItemProps) {
  const Icon = activity.icon;

  return (
    <div className="p-2.5 bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-all">
      <div className="flex items-center gap-3">
        <div className="flex-shrink-0 h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500">
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-700">
            <span className="font-medium">{activity.actor}</span>{" "}
            <span className="text-gray-500">{activity.action}</span>{" "}
            <span className="font-medium text-gray-900">{activity.target}</span>
          </p>
          <p className="text-xs text-gray-400 mt-0.5">{activity.time}</p>
        </div>
        <button className="flex-shrink-0 text-gray-400 hover:text-gray-600">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}

// ---------- QUICK ACTION ----------
interface QuickActionProps {
  action: {
    label: string;
    icon: React.ElementType;
    to: string;
    color: string;
  };
}

function QuickAction({ action }: QuickActionProps) {
  const Icon = action.icon;

  const colorClasses = {
    primary: "bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200",
    blue: "bg-blue-50 hover:bg-blue-100 text-blue-600 border-blue-200",
    green: "bg-green-50 hover:bg-green-100 text-green-600 border-green-200",
    purple: "bg-purple-50 hover:bg-purple-100 text-purple-600 border-purple-200",
    amber: "bg-amber-50 hover:bg-amber-100 text-amber-600 border-amber-200",
    indigo: "bg-indigo-50 hover:bg-indigo-100 text-indigo-600 border-indigo-200",
    violet: "bg-violet-50 hover:bg-violet-100 text-violet-600 border-violet-200",
  };

  return (
    <Link
      to={action.to}
      className={`flex flex-col items-center justify-center p-3 rounded-lg border ${colorClasses[action.color as keyof typeof colorClasses]} transition-all hover:shadow-md text-center`}
    >
      <Icon className="h-5 w-5 mb-1" />
      <span className="text-xs font-medium leading-tight">{action.label}</span>
    </Link>
  );
}

// ---------- ATTENTION ITEM ----------
interface AttentionItemProps {
  item: {
    id: string;
    title: string;
    problem: string;
    urgency: "critical" | "warning" | "info";
    time: string;
    action: string;
  };
}

function AttentionItem({ item }: AttentionItemProps) {
  const urgencyColors = {
    critical: "border-red-300 bg-red-50",
    warning: "border-amber-300 bg-amber-50",
    info: "border-blue-300 bg-blue-50",
  };

  const urgencyDots = {
    critical: "bg-red-500",
    warning: "bg-amber-500",
    info: "bg-blue-500",
  };

  return (
    <div className={`p-3 rounded-lg border ${urgencyColors[item.urgency]} transition-all`}>
      <div className="flex items-start gap-3">
        <div className={`flex-shrink-0 mt-1 h-2.5 w-2.5 rounded-full ${urgencyDots[item.urgency]}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center flex-wrap gap-2">
            <span className="font-medium text-gray-900">{item.title}</span>
            <span className="text-xs text-gray-500">· {item.time}</span>
          </div>
          <p className="text-sm text-gray-600 mt-0.5">{item.problem}</p>
        </div>
        <button className="flex-shrink-0 text-xs font-medium text-blue-600 hover:text-blue-800 px-3 py-1.5 rounded bg-white border border-blue-200 hover:bg-blue-50 transition-colors">
          {item.action}
        </button>
      </div>
    </div>
  );
}

// ============================================================
// SKELETON LOADING STATE
// ============================================================

function DashboardSkeleton() {
  return (
    <div className="min-h-full bg-[#F8FAFC] px-4 py-6 md:px-8 md:py-8">
      <div className="mx-auto max-w-7xl">
        {/* Greeting skeleton */}
        <div className="mb-6">
          <div className="h-8 w-64 bg-gray-200 rounded animate-pulse" />
          <div className="mt-1 h-4 w-80 bg-gray-200 rounded animate-pulse" />
        </div>

        {/* Today's Work skeleton */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="p-3 bg-white rounded-lg border border-gray-200 h-20 animate-pulse" />
            ))}
          </div>
        </div>

        {/* Two-column skeleton */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 mb-6">
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="space-y-3">
              {[1, 2].map((i) => (
                <div key={i} className="p-3 bg-white rounded-lg border border-gray-200 h-24 animate-pulse" />
              ))}
            </div>
          </div>
          <div>
            <div className="flex items-center justify-between mb-3">
              <div className="h-6 w-32 bg-gray-200 rounded animate-pulse" />
              <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
            </div>
            <div className="space-y-2">
              {[1, 2, 3].map((i) => (
                <div key={i} className="p-2.5 bg-white rounded-lg border border-gray-200 h-16 animate-pulse" />
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions skeleton */}
        <div className="mb-6">
          <div className="h-6 w-32 bg-gray-200 rounded animate-pulse mb-3" />
          <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 md:grid-cols-7">
            {[1, 2, 3, 4, 5, 6, 7].map((i) => (
              <div key={i} className="p-3 rounded-lg border border-gray-200 h-20 bg-gray-100 animate-pulse" />
            ))}
          </div>
        </div>

        {/* Cases needing attention skeleton */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-3">
            <div className="h-6 w-40 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-16 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="space-y-2">
            {[1, 2].map((i) => (
              <div key={i} className="p-3 bg-white rounded-lg border border-gray-200 h-20 animate-pulse" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}