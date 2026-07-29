// src/routes/admin-dashboard.tsx
// Fully Interactive Admin Dashboard with Working UI

import { useState, useEffect } from "react";
import {
    Users,
    Briefcase,
    CheckSquare,
    FileText,
    Clock,
    AlertTriangle,
    Activity,
    Shield,
    HardDrive,
    Calendar,
    Bell,
    RefreshCw,
    TrendingUp,
    CheckCircle2,
    XCircle,
    AlertCircle,
    Search,
    Filter,
    Plus,
    Eye,
    Edit,
    Trash2,
    ChevronDown,
    ChevronUp,
    MoreHorizontal,
    UserPlus,
    Upload,
    Gavel,
    Send,
    CreditCard,
    Download,
    Printer,
    Settings,
    LogOut,
    HelpCircle,
    MessageSquare,
    Star,
    Flag,
    Paperclip,
    Link2,
    Copy,
    Share2,
    ExternalLink,
} from "lucide-react";
import { Avatar, Badge, Btn } from "@/components/page";
import { useAuth } from "@/lib/auth";
import { pushToast } from "@/components/enterprise";

// ============================================================
// MAIN DASHBOARD COMPONENT
// ============================================================

export default function AdminDashboard() {
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState("overview");
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState<"employee" | "case" | "task" | "ticket" | null>(null);
    const [filterStatus, setFilterStatus] = useState("all");
    const [filterPriority, setFilterPriority] = useState("all");
    const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
        overview: true,
        employees: true,
        cases: true,
        tasks: true,
        tickets: true,
        approvals: true,
        activity: true,
    });
    const [notificationCount, setNotificationCount] = useState(5);

    // Mock data with state
    const [employees, setEmployees] = useState([
        { id: "EMP-001", name: "Priya Sharma", role: "Senior Lawyer", department: "Litigation", status: "online", tasks: 12, cases: 8, progress: 85, efficiency: 92, lastActive: "2 min ago" },
        { id: "EMP-002", name: "Rahul Mehta", role: "Lawyer", department: "Corporate", status: "busy", tasks: 8, cases: 5, progress: 60, efficiency: 78, lastActive: "15 min ago" },
        { id: "EMP-003", name: "Sneha Patel", role: "Junior Lawyer", department: "Property", status: "in_court", tasks: 6, cases: 4, progress: 45, efficiency: 85, lastActive: "45 min ago" },
        { id: "EMP-004", name: "Ankit Kumar", role: "Associate", department: "Litigation", status: "online", tasks: 4, cases: 3, progress: 90, efficiency: 95, lastActive: "5 min ago" },
        { id: "EMP-005", name: "Meera Nair", role: "Documentation", department: "Operations", status: "idle", tasks: 3, cases: 2, progress: 30, efficiency: 65, lastActive: "1 hour ago" },
        { id: "EMP-006", name: "Vikram Singh", role: "Senior Lawyer", department: "Criminal", status: "online", tasks: 10, cases: 7, progress: 75, efficiency: 88, lastActive: "10 min ago" },
        { id: "EMP-007", name: "Neha Gupta", role: "Lawyer", department: "Family", status: "busy", tasks: 7, cases: 4, progress: 55, efficiency: 72, lastActive: "30 min ago" },
        { id: "EMP-008", name: "Arjun Reddy", role: "Associate", department: "Corporate", status: "online", tasks: 5, cases: 3, progress: 80, efficiency: 90, lastActive: "8 min ago" },
    ]);

    const [cases, setCases] = useState([
        { id: "CS-2041", title: "Kaur v. Meridian Holdings", client: "Ravinder Kaur", lawyer: "Priya Sharma", stage: "Discovery", progress: 68, deadline: "2026-08-12", risk: "High", status: "Active" },
        { id: "CS-2118", title: "Aeon Labs — IP Portfolio", client: "Aeon Labs", lawyer: "Rahul Mehta", stage: "Filing", progress: 42, deadline: "2026-07-24", risk: "Medium", status: "Active" },
        { id: "CS-2087", title: "Northwind — Series B", client: "Northwind Trading", lawyer: "Priya Sharma", stage: "Diligence", progress: 85, deadline: "2026-07-26", risk: "Low", status: "Active" },
        { id: "CS-1998", title: "State v. Ramanathan", client: "K. Ramanathan", lawyer: "Vikram Singh", stage: "Trial", progress: 92, deadline: "2026-07-23", risk: "Critical", status: "Active" },
        { id: "CS-2064", title: "Halcyon Estates Dispute", client: "Halcyon Estates", lawyer: "Sneha Patel", stage: "Mediation", progress: 55, deadline: "2026-07-28", risk: "Medium", status: "On Hold" },
    ]);

    const [tickets, setTickets] = useState([
        { id: "TCK-1421", type: "Document Access", employee: "Ankit Kumar", priority: "High", status: "Open", subject: "Access to Discovery folder CS-2041", createdAt: "2026-07-29" },
        { id: "TCK-1418", type: "Leave Request", employee: "Meera Nair", priority: "Medium", status: "In Progress", subject: "Leave request for 2 days", createdAt: "2026-07-28" },
        { id: "TCK-1414", type: "Case Access", employee: "Neha Gupta", priority: "Low", status: "Open", subject: "Add to Kaur v. Meridian case", createdAt: "2026-07-27" },
        { id: "TCK-1408", type: "System Access", employee: "Arjun Reddy", priority: "Critical", status: "Open", subject: "Access to billing system", createdAt: "2026-07-26" },
    ]);

    const [approvals, setApprovals] = useState([
        { id: "APP-001", type: "Document", title: "Motion to Dismiss v4", requester: "Rahul Mehta", status: "Pending", priority: "High", createdAt: "2026-07-29" },
        { id: "APP-002", type: "Employee", title: "New Employee: Devika Bhat", requester: "HR", status: "Pending", priority: "Medium", createdAt: "2026-07-28" },
        { id: "APP-003", type: "Invoice", title: "Invoice #INV-8842", requester: "Accounts", status: "Pending", priority: "Critical", createdAt: "2026-07-27" },
        { id: "APP-004", type: "Client", title: "New Client: Zenith Motors", requester: "Priya Sharma", status: "Approved", priority: "Low", createdAt: "2026-07-26" },
    ]);

    const [activityLog, setActivityLog] = useState([
        { time: "09:42", employee: "Priya Sharma", action: "started drafting", target: "Lease Agreement", case: "ABC Builders" },
        { time: "09:45", employee: "Rahul Mehta", action: "uploaded", target: "Affidavit.pdf", case: "Kaur v. Meridian" },
        { time: "09:47", employee: "Sneha Patel", action: "completed", target: "Legal Notice", case: "Sharma Trust" },
        { time: "09:51", employee: "Ankit Kumar", action: "requested access", target: "Property Documents", case: "CIDCO Transfer" },
        { time: "09:54", employee: "Admin", action: "approved", target: "Ticket #483", case: "System" },
    ]);

    const [showNotificationPanel, setShowNotificationPanel] = useState(false);

    // ============================================================
    // INTERACTIVE FUNCTIONS
    // ============================================================

    // Toast notifications
    const showToast = (title: string, description: string, tone: "success" | "error" | "warning" | "info") => {
        pushToast({ title, description, tone });
    };

    // Handle employee click
    const handleEmployeeClick = (id: string) => {
        setSelectedEmployee(id);
        setModalType("employee");
        setShowModal(true);
    };

    // Handle case click
    const handleCaseClick = (id: string) => {
        setModalType("case");
        setShowModal(true);
        showToast("Case opened", `Viewing case ${id}`, "info");
    };

    // Handle ticket actions
    const handleTicketAction = (id: string, action: "approve" | "reject" | "view") => {
        const ticket = tickets.find(t => t.id === id);
        if (!ticket) return;

        if (action === "approve") {
            setTickets(tickets.map(t => t.id === id ? { ...t, status: "Resolved" } : t));
            showToast("Ticket approved", `Ticket ${id} has been approved`, "success");
        } else if (action === "reject") {
            setTickets(tickets.map(t => t.id === id ? { ...t, status: "Rejected" } : t));
            showToast("Ticket rejected", `Ticket ${id} has been rejected`, "error");
        } else {
            showToast("Viewing ticket", `Opening ticket ${id}`, "info");
        }
    };

    // Handle approval actions
    const handleApprovalAction = (id: string, action: "approve" | "reject") => {
        const approval = approvals.find(a => a.id === id);
        if (!approval) return;

        if (action === "approve") {
            setApprovals(approvals.map(a => a.id === id ? { ...a, status: "Approved" } : a));
            showToast("Approval granted", `${approval.type}: ${approval.title}`, "success");
        } else {
            setApprovals(approvals.map(a => a.id === id ? { ...a, status: "Rejected" } : a));
            showToast("Approval rejected", `${approval.type}: ${approval.title}`, "error");
        }
    };

    // Handle status filter
    const handleStatusFilter = (status: string) => {
        setFilterStatus(status);
        showToast("Filter applied", `Showing ${status} items`, "info");
    };

    // Handle priority filter
    const handlePriorityFilter = (priority: string) => {
        setFilterPriority(priority);
        showToast("Filter applied", `Showing ${priority} priority`, "info");
    };

    // Handle search
    const handleSearch = (query: string) => {
        setSearchQuery(query);
        if (query.length > 2) {
            showToast("Searching", `Results for "${query}"`, "info");
        }
    };

    // Handle section toggle
    const toggleSection = (section: string) => {
        setExpandedSections(prev => ({
            ...prev,
            [section]: !prev[section]
        }));
    };

    // Handle new employee
    const handleNewEmployee = () => {
        setModalType("employee");
        setShowModal(true);
    };

    // Handle refresh
    const handleRefresh = () => {
        showToast("Refreshing", "Dashboard data is being updated", "info");
        setTimeout(() => {
            showToast("Refresh complete", "All data is up to date", "success");
        }, 1500);
    };

    // Handle notification click
    const handleNotificationClick = () => {
        setShowNotificationPanel(!showNotificationPanel);
        if (!showNotificationPanel) {
            setNotificationCount(0);
        }
    };

    // Handle export
    const handleExport = () => {
        showToast("Exporting", "Generating report...", "info");
        setTimeout(() => {
            showToast("Export complete", "Report is ready for download", "success");
        }, 1000);
    };

    // Filtered data
    const filteredEmployees = employees.filter(e =>
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.department.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const filteredTickets = tickets.filter(t =>
        (filterStatus === "all" || t.status === filterStatus) &&
        (filterPriority === "all" || t.priority === filterPriority)
    );

    const filteredApprovals = approvals.filter(a =>
        filterStatus === "all" || a.status === filterStatus
    );

    // Status colors
    const statusColors: Record<string, string> = {
        online: "bg-green-500",
        offline: "bg-gray-400",
        in_court: "bg-purple-500",
        busy: "bg-amber-500",
        idle: "bg-blue-400",
    };

    const priorityColors: Record<string, string> = {
        Critical: "bg-red-100 text-red-700",
        High: "bg-amber-100 text-amber-700",
        Medium: "bg-blue-100 text-blue-700",
        Low: "bg-gray-100 text-gray-600",
    };

    const statusBadgeColors: Record<string, any> = {
        Open: "warning",
        "In Progress": "info",
        Resolved: "success",
        Rejected: "danger",
        Active: "success",
        "On Hold": "warning",
        Pending: "warning",
        Approved: "success",
    };

    return (
        <div className="min-h-full bg-[#F8FAFC] px-4 py-6 md:px-8 md:py-8">
            <div className="mx-auto max-w-7xl">
                {/* ============================================================
            HEADER WITH ACTIONS
            ============================================================ */}
                <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 md:text-3xl">
                            Admin Dashboard
                        </h1>
                        <p className="mt-1 text-sm text-gray-500">
                            Firm Control Center · {new Date().toLocaleDateString("en-IN", {
                                weekday: "long",
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                            })}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                        {/* Notification Bell */}
                        <button
                            onClick={handleNotificationClick}
                            className="relative rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                        >
                            <Bell className="h-5 w-5" />
                            {notificationCount > 0 && (
                                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">
                                    {notificationCount}
                                </span>
                            )}
                        </button>

                        {/* Export Button */}
                        <button
                            onClick={handleExport}
                            className="rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 transition-colors flex items-center gap-1.5"
                        >
                            <Download className="h-4 w-4" />
                            Export
                        </button>

                        {/* Refresh Button */}
                        <button
                            onClick={handleRefresh}
                            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                        >
                            <RefreshCw className="h-5 w-5" />
                        </button>

                        {/* New Employee Button */}
                        <button
                            onClick={handleNewEmployee}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors flex items-center gap-1.5"
                        >
                            <UserPlus className="h-4 w-4" />
                            New Employee
                        </button>
                    </div>
                </div>

                {/* ============================================================
            NOTIFICATION PANEL (Slide down)
            ============================================================ */}
                {showNotificationPanel && (
                    <div className="mb-4 rounded-lg border border-gray-200 bg-white p-4 shadow-lg">
                        <div className="flex items-center justify-between mb-3">
                            <h3 className="font-semibold text-gray-900">Recent Notifications</h3>
                            <button
                                onClick={() => setShowNotificationPanel(false)}
                                className="text-gray-400 hover:text-gray-600"
                            >
                                <XCircle className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="space-y-2 max-h-60 overflow-y-auto">
                            {[
                                { title: "New Ticket Raised", desc: "Ankit Kumar requested document access", time: "2 min ago", priority: "High" },
                                { title: "Case Assigned", desc: "Kaur v. Meridian assigned to Priya Sharma", time: "15 min ago", priority: "Medium" },
                                { title: "Document Uploaded", desc: "Affidavit.pdf uploaded by Rahul Mehta", time: "30 min ago", priority: "Low" },
                                { title: "Approval Needed", desc: "Invoice #INV-8842 needs your approval", time: "1 hour ago", priority: "Critical" },
                            ].map((n, i) => (
                                <div key={i} className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors">
                                    <div className={`mt-0.5 h-2 w-2 rounded-full ${n.priority === "Critical" ? "bg-red-500" : n.priority === "High" ? "bg-amber-500" : n.priority === "Medium" ? "bg-blue-500" : "bg-gray-400"}`} />
                                    <div className="flex-1">
                                        <p className="text-sm font-medium text-gray-900">{n.title}</p>
                                        <p className="text-xs text-gray-500">{n.desc}</p>
                                    </div>
                                    <span className="text-xs text-gray-400">{n.time}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ============================================================
            SECTION 1: FIRM OVERVIEW - KPI CARDS
            ============================================================ */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold text-gray-900">Firm Overview</h2>
                        <button
                            onClick={() => toggleSection("overview")}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            {expandedSections.overview ? "Collapse" : "Expand"}
                        </button>
                    </div>
                    {expandedSections.overview && (
                        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8">
                            <KPICard
                                label="Employees Online"
                                value={`${employees.filter(e => e.status === "online").length} / ${employees.length}`}
                                icon={Users}
                                color="blue"
                                onClick={() => showToast("Employee stats", `${employees.filter(e => e.status === "online").length} employees online`, "info")}
                            />
                            <KPICard
                                label="Active Cases"
                                value={cases.filter(c => c.status === "Active").length}
                                icon={Briefcase}
                                color="indigo"
                                trend="+12"
                                onClick={() => showToast("Case stats", `${cases.filter(c => c.status === "Active").length} active cases`, "info")}
                            />
                            <KPICard
                                label="Open Tasks"
                                value={employees.reduce((sum, e) => sum + e.tasks, 0)}
                                icon={CheckSquare}
                                color="amber"
                                trend="+8"
                                onClick={() => showToast("Task stats", `${employees.reduce((sum, e) => sum + e.tasks, 0)} open tasks`, "info")}
                            />
                            <KPICard
                                label="Open Tickets"
                                value={tickets.filter(t => t.status === "Open").length}
                                icon={AlertCircle}
                                color="red"
                                trend="+5"
                                onClick={() => showToast("Ticket stats", `${tickets.filter(t => t.status === "Open").length} open tickets`, "info")}
                            />
                            <KPICard
                                label="Pending Approvals"
                                value={approvals.filter(a => a.status === "Pending").length}
                                icon={CheckCircle2}
                                color="orange"
                                onClick={() => showToast("Approval stats", `${approvals.filter(a => a.status === "Pending").length} pending approvals`, "info")}
                            />
                            <KPICard
                                label="Total Employees"
                                value={employees.length}
                                icon={Users}
                                color="green"
                                onClick={() => showToast("Employee stats", `${employees.length} total employees`, "info")}
                            />
                            <KPICard
                                label="Cases This Month"
                                value={cases.length}
                                icon={Briefcase}
                                color="purple"
                                onClick={() => showToast("Case stats", `${cases.length} cases this month`, "info")}
                            />
                            <KPICard
                                label="Completion Rate"
                                value="87%"
                                icon={TrendingUp}
                                color="green"
                                trend="+3%"
                                onClick={() => showToast("Performance", "Overall completion rate: 87%", "success")}
                            />
                        </div>
                    )}
                </div>

                {/* ============================================================
            SECTION 2: SEARCH AND FILTERS
            ============================================================ */}
                <div className="mb-6 flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 min-w-[200px]">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search employees, cases, tickets..."
                            value={searchQuery}
                            onChange={(e) => handleSearch(e.target.value)}
                            className="w-full rounded-lg border border-gray-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                        />
                    </div>
                    <select
                        value={filterStatus}
                        onChange={(e) => handleStatusFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                    >
                        <option value="all">All Status</option>
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Active">Active</option>
                        <option value="Pending">Pending</option>
                    </select>
                    <select
                        value={filterPriority}
                        onChange={(e) => handlePriorityFilter(e.target.value)}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm focus:border-blue-400 focus:outline-none"
                    >
                        <option value="all">All Priority</option>
                        <option value="Critical">Critical</option>
                        <option value="High">High</option>
                        <option value="Medium">Medium</option>
                        <option value="Low">Low</option>
                    </select>
                    <button
                        onClick={() => { setFilterStatus("all"); setFilterPriority("all"); setSearchQuery(""); showToast("Filters cleared", "All filters have been reset", "info"); }}
                        className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm hover:bg-gray-50 transition-colors"
                    >
                        Clear Filters
                    </button>
                </div>

                {/* ============================================================
            SECTION 3: LIVE ACTIVITY
            ============================================================ */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                            <Activity className="h-5 w-5 text-blue-500" />
                            Live Activity
                            <span className="flex items-center gap-1.5 ml-2 text-xs text-green-500">
                                <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                                Live
                            </span>
                        </h2>
                        <button
                            onClick={() => toggleSection("activity")}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            {expandedSections.activity ? "Collapse" : "Expand"}
                        </button>
                    </div>
                    {expandedSections.activity && (
                        <div className="bg-white rounded-lg border border-gray-200 p-4">
                            <div className="space-y-1 max-h-[300px] overflow-y-auto">
                                {activityLog.map((item, index) => (
                                    <div
                                        key={index}
                                        className="flex items-start gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors border-b border-gray-50 last:border-0 cursor-pointer"
                                        onClick={() => showToast("Activity detail", `${item.employee} ${item.action} ${item.target}`, "info")}
                                    >
                                        <div className="flex-shrink-0 mt-0.5">
                                            <div className="h-8 w-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 text-xs font-semibold">
                                                {item.employee.split(" ").map((n) => n[0]).join("")}
                                            </div>
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm text-gray-700">
                                                <span className="font-medium">{item.employee}</span>
                                                <span className="text-gray-500"> {item.action} </span>
                                                <span className="font-medium text-gray-900">{item.target}</span>
                                            </p>
                                            {item.case && (
                                                <p className="text-xs text-gray-400 mt-0.5">Case: {item.case}</p>
                                            )}
                                        </div>
                                        <div className="flex-shrink-0 text-xs text-gray-400">{item.time}</div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ============================================================
            SECTION 4: EMPLOYEE PERFORMANCE
            ============================================================ */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold text-gray-900">Employee Performance</h2>
                        <button
                            onClick={() => toggleSection("employees")}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            {expandedSections.employees ? "Collapse" : "Expand"}
                        </button>
                    </div>
                    {expandedSections.employees && (
                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {filteredEmployees.map((emp) => (
                                <div
                                    key={emp.id}
                                    className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all cursor-pointer"
                                    onClick={() => handleEmployeeClick(emp.id)}
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="relative">
                                            <div className="h-12 w-12 rounded-full bg-gray-200 flex items-center justify-center text-sm font-semibold text-gray-600">
                                                {emp.name.split(" ").map((n) => n[0]).join("")}
                                            </div>
                                            <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${statusColors[emp.status]}`} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2">
                                                <span className="font-medium text-gray-900 text-sm">{emp.name}</span>
                                                <Badge tone="neutral" className="text-[10px]">{emp.role}</Badge>
                                            </div>
                                            <p className="text-xs text-gray-500">{emp.department}</p>
                                            <p className="text-xs text-gray-400 mt-0.5">Last active: {emp.lastActive}</p>
                                        </div>
                                    </div>
                                    <div className="mt-3">
                                        <div className="flex items-center justify-between text-xs">
                                            <span className="text-gray-500">Progress</span>
                                            <span className="font-medium text-gray-700">{emp.progress}%</span>
                                        </div>
                                        <div className="mt-1 h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${emp.progress >= 80 ? "bg-green-500" : emp.progress >= 50 ? "bg-amber-500" : "bg-blue-500"}`}
                                                style={{ width: `${emp.progress}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="mt-3 flex items-center justify-between text-xs text-gray-500">
                                        <span>{emp.tasks} tasks</span>
                                        <span>{emp.cases} cases</span>
                                        <span className="text-green-600">{emp.efficiency}% efficiency</span>
                                    </div>
                                    <div className="mt-3 flex gap-1">
                                        <button
                                            onClick={(e) => { e.stopPropagation(); showToast("Message sent", `Message sent to ${emp.name}`, "success"); }}
                                            className="flex-1 rounded-lg border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50 transition-colors"
                                        >
                                            Message
                                        </button>
                                        <button
                                            onClick={(e) => { e.stopPropagation(); showToast("Viewing profile", `Opening ${emp.name}'s profile`, "info"); }}
                                            className="flex-1 rounded-lg border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50 transition-colors"
                                        >
                                            View Profile
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ============================================================
            SECTION 5: ACTIVE CASES
            ============================================================ */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold text-gray-900">Active Cases</h2>
                        <button
                            onClick={() => toggleSection("cases")}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            {expandedSections.cases ? "Collapse" : "Expand"}
                        </button>
                    </div>
                    {expandedSections.cases && (
                        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm">
                                    <thead className="bg-gray-50">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Case</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Client</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Lawyer</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Progress</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Risk</th>
                                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                                            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-200">
                                        {cases.map((c) => (
                                            <tr key={c.id} className="hover:bg-gray-50 transition-colors cursor-pointer" onClick={() => handleCaseClick(c.id)}>
                                                <td className="px-4 py-3">
                                                    <div>
                                                        <span className="font-medium text-gray-900">{c.title}</span>
                                                        <span className="block text-xs text-gray-400">{c.id}</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-gray-600">{c.client}</td>
                                                <td className="px-4 py-3 text-gray-600">{c.lawyer}</td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="h-1.5 w-16 rounded-full bg-gray-100 overflow-hidden">
                                                            <div
                                                                className={`h-full rounded-full ${c.progress >= 80 ? "bg-green-500" : c.progress >= 50 ? "bg-amber-500" : "bg-blue-500"}`}
                                                                style={{ width: `${c.progress}%` }}
                                                            />
                                                        </div>
                                                        <span className="text-xs text-gray-500">{c.progress}%</span>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge tone={c.risk === "Critical" ? "danger" : c.risk === "High" ? "warning" : c.risk === "Medium" ? "info" : "neutral"}>
                                                        {c.risk}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <Badge tone={statusBadgeColors[c.status] || "neutral"}>
                                                        {c.status}
                                                    </Badge>
                                                </td>
                                                <td className="px-4 py-3 text-right">
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); showToast("Viewing case", `Opening ${c.id}`, "info"); }}
                                                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                                                    >
                                                        <Eye className="h-4 w-4" />
                                                    </button>
                                                    <button
                                                        onClick={(e) => { e.stopPropagation(); showToast("Tasks", `Viewing tasks for ${c.id}`, "info"); }}
                                                        className="rounded-lg p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                                                    >
                                                        <CheckSquare className="h-4 w-4" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>

                {/* ============================================================
            SECTION 6: TICKET CENTER
            ============================================================ */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold text-gray-900">Ticket Center</h2>
                        <button
                            onClick={() => toggleSection("tickets")}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            {expandedSections.tickets ? "Collapse" : "Expand"}
                        </button>
                    </div>
                    {expandedSections.tickets && (
                        <div className="space-y-2">
                            {filteredTickets.map((ticket) => (
                                <div key={ticket.id} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all">
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-medium text-gray-900">{ticket.subject}</span>
                                                <Badge tone="neutral" className="text-[10px]">{ticket.type}</Badge>
                                                <Badge tone={ticket.priority === "Critical" ? "danger" : ticket.priority === "High" ? "warning" : "neutral"} className="text-[10px]">
                                                    {ticket.priority}
                                                </Badge>
                                                <Badge tone={statusBadgeColors[ticket.status] || "neutral"} className="text-[10px]">
                                                    {ticket.status}
                                                </Badge>
                                            </div>
                                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                                <span>By: {ticket.employee}</span>
                                                <span>•</span>
                                                <span>{ticket.createdAt}</span>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={() => handleTicketAction(ticket.id, "view")}
                                                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                                            >
                                                <Eye className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleTicketAction(ticket.id, "approve")}
                                                className="rounded-lg p-1.5 text-green-500 hover:bg-green-50 transition-colors"
                                                disabled={ticket.status === "Resolved" || ticket.status === "Rejected"}
                                            >
                                                <CheckCircle2 className="h-4 w-4" />
                                            </button>
                                            <button
                                                onClick={() => handleTicketAction(ticket.id, "reject")}
                                                className="rounded-lg p-1.5 text-red-500 hover:bg-red-50 transition-colors"
                                                disabled={ticket.status === "Resolved" || ticket.status === "Rejected"}
                                            >
                                                <XCircle className="h-4 w-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                            {filteredTickets.length === 0 && (
                                <div className="bg-white rounded-lg border border-gray-200 p-8 text-center">
                                    <AlertCircle className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                                    <p className="text-gray-500">No tickets match your filters</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* ============================================================
            SECTION 7: APPROVAL CENTER
            ============================================================ */}
                <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-lg font-semibold text-gray-900">Approval Center</h2>
                        <button
                            onClick={() => toggleSection("approvals")}
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            {expandedSections.approvals ? "Collapse" : "Expand"}
                        </button>
                    </div>
                    {expandedSections.approvals && (
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                            {filteredApprovals.map((approval) => (
                                <div key={approval.id} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <Badge tone="neutral" className="text-[10px]">{approval.type}</Badge>
                                                <Badge tone={approval.priority === "Critical" ? "danger" : approval.priority === "High" ? "warning" : "neutral"} className="text-[10px]">
                                                    {approval.priority}
                                                </Badge>
                                                <Badge tone={statusBadgeColors[approval.status] || "neutral"} className="text-[10px]">
                                                    {approval.status}
                                                </Badge>
                                            </div>
                                            <p className="mt-1 font-medium text-gray-900">{approval.title}</p>
                                            <p className="text-xs text-gray-500">By: {approval.requester}</p>
                                        </div>
                                    </div>
                                    <div className="mt-3 flex items-center gap-2">
                                        {approval.status === "Pending" && (
                                            <>
                                                <button
                                                    onClick={() => handleApprovalAction(approval.id, "approve")}
                                                    className="flex-1 rounded-lg bg-green-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-green-600 transition-colors"
                                                >
                                                    Approve
                                                </button>
                                                <button
                                                    onClick={() => handleApprovalAction(approval.id, "reject")}
                                                    className="flex-1 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-600 transition-colors"
                                                >
                                                    Reject
                                                </button>
                                            </>
                                        )}
                                        {approval.status !== "Pending" && (
                                            <span className="text-xs text-gray-500">
                                                {approval.status} on {approval.createdAt}
                                            </span>
                                        )}
                                        <button
                                            onClick={() => showToast("Viewing approval", `Opening ${approval.title}`, "info")}
                                            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-600 transition-colors"
                                        >
                                            <Eye className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* ============================================================
            SECTION 8: QUICK ACTIONS
            ============================================================ */}
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Actions</h2>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
                        {[
                            { label: "Create Case", icon: Briefcase, color: "blue", action: () => showToast("Create Case", "Opening case creation form", "info") },
                            { label: "Create Client", icon: Users, color: "green", action: () => showToast("Create Client", "Opening client creation form", "info") },
                            { label: "New Employee", icon: UserPlus, color: "purple", action: () => { setModalType("employee"); setShowModal(true); } },
                            { label: "Create Task", icon: CheckSquare, color: "amber", action: () => showToast("Create Task", "Opening task creation form", "info") },
                            { label: "Upload Docs", icon: Upload, color: "indigo", action: () => showToast("Upload Documents", "Opening upload dialog", "info") },
                            { label: "Schedule Hearing", icon: Gavel, color: "red", action: () => showToast("Schedule Hearing", "Opening hearing scheduler", "info") },
                            { label: "Generate Draft", icon: FileText, color: "teal", action: () => showToast("Generate Draft", "Opening draft generator", "info") },
                            { label: "Create Invoice", icon: CreditCard, color: "pink", action: () => showToast("Create Invoice", "Opening invoice creator", "info") },
                        ].map((action) => {
                            const Icon = action.icon;
                            const colorMap: Record<string, string> = {
                                blue: "bg-blue-50 text-blue-600",
                                green: "bg-green-50 text-green-600",
                                purple: "bg-purple-50 text-purple-600",
                                amber: "bg-amber-50 text-amber-600",
                                indigo: "bg-indigo-50 text-indigo-600",
                                red: "bg-red-50 text-red-600",
                                teal: "bg-teal-50 text-teal-600",
                                pink: "bg-pink-50 text-pink-600",
                            };
                            return (
                                <button
                                    key={action.label}
                                    onClick={action.action}
                                    className="flex flex-col items-center justify-center p-3 rounded-lg border border-gray-200 bg-white hover:shadow-md transition-all text-center"
                                >
                                    <div className={`rounded-lg p-2.5 ${colorMap[action.color]}`}>
                                        <Icon className="h-5 w-5" />
                                    </div>
                                    <span className="text-xs font-medium text-gray-700 mt-1.5">{action.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* ============================================================
            FOOTER: Today's Summary
            ============================================================ */}
                <div className="rounded-lg border border-gray-200 bg-white p-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Activity className="h-5 w-5 text-gray-500" />
                            <span className="font-medium text-gray-700">Today's Summary</span>
                        </div>
                        <span className="text-sm text-gray-500">
                            Updated {new Date().toLocaleTimeString()}
                        </span>
                    </div>
                    <div className="mt-3 grid grid-cols-3 gap-3 md:grid-cols-6">
                        <SummaryItem label="Tasks Completed" value={138} />
                        <SummaryItem label="Hearings Finished" value={24} />
                        <SummaryItem label="Cases Closed" value={12} />
                        <SummaryItem label="Documents Uploaded" value={45} />
                        <SummaryItem label="Approvals Completed" value={8} />
                        <SummaryItem label="Employees Active" value={34} />
                    </div>
                </div>

                {/* ============================================================
            MODAL
            ============================================================ */}
                {showModal && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowModal(false)}>
                        <div className="w-full max-w-md rounded-lg bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-between mb-4">
                                <h3 className="text-lg font-semibold text-gray-900">
                                    {modalType === "employee" ? "Employee Details" :
                                        modalType === "case" ? "Case Details" :
                                            modalType === "task" ? "Task Details" :
                                                "Ticket Details"}
                                </h3>
                                <button onClick={() => setShowModal(false)} className="text-gray-400 hover:text-gray-600">
                                    <XCircle className="h-5 w-5" />
                                </button>
                            </div>
                            <div className="space-y-3">
                                {modalType === "employee" && selectedEmployee && (
                                    <>
                                        {(() => {
                                            const emp = employees.find(e => e.id === selectedEmployee);
                                            if (!emp) return <p>Employee not found</p>;
                                            return (
                                                <>
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center text-xl font-semibold text-gray-600">
                                                            {emp.name.split(" ").map((n) => n[0]).join("")}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">{emp.name}</p>
                                                            <p className="text-sm text-gray-500">{emp.role} · {emp.department}</p>
                                                            <p className="text-sm text-gray-400">Status: {emp.status}</p>
                                                        </div>
                                                    </div>
                                                    <div className="grid grid-cols-2 gap-2 text-sm">
                                                        <div className="rounded-lg bg-gray-50 p-2 text-center">
                                                            <p className="font-semibold text-gray-900">{emp.tasks}</p>
                                                            <p className="text-xs text-gray-500">Tasks</p>
                                                        </div>
                                                        <div className="rounded-lg bg-gray-50 p-2 text-center">
                                                            <p className="font-semibold text-gray-900">{emp.cases}</p>
                                                            <p className="text-xs text-gray-500">Cases</p>
                                                        </div>
                                                    </div>
                                                    <button
                                                        onClick={() => { showToast("Message sent", `Message sent to ${emp.name}`, "success"); setShowModal(false); }}
                                                        className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                                                    >
                                                        Send Message
                                                    </button>
                                                </>
                                            );
                                        })()}
                                    </>
                                )}
                                {modalType === "case" && (
                                    <>
                                        <p className="text-sm text-gray-600">Case details will appear here</p>
                                        <button
                                            onClick={() => { showToast("Opening case", "Case view opened", "success"); setShowModal(false); }}
                                            className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                                        >
                                            Open Case
                                        </button>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

// ============================================================
// COMPONENTS
// ============================================================

interface KPICardProps {
    label: string;
    value: string | number;
    icon: React.ElementType;
    color: "blue" | "green" | "indigo" | "amber" | "purple" | "orange" | "red" | "gray";
    trend?: string;
    subtitle?: string;
    onClick?: () => void;
}

function KPICard({ label, value, icon: Icon, color, trend, subtitle, onClick }: KPICardProps) {
    const colorClasses: Record<string, string> = {
        blue: "bg-blue-50 text-blue-600",
        green: "bg-green-50 text-green-600",
        indigo: "bg-indigo-50 text-indigo-600",
        amber: "bg-amber-50 text-amber-600",
        purple: "bg-purple-50 text-purple-600",
        orange: "bg-orange-50 text-orange-600",
        red: "bg-red-50 text-red-600",
        gray: "bg-gray-50 text-gray-600",
    };

    return (
        <div
            className="rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md cursor-pointer"
            onClick={onClick}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</p>
                    <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
                </div>
                <div className={`rounded-lg p-2 ${colorClasses[color]}`}>
                    <Icon className="h-4 w-4" />
                </div>
            </div>
            {subtitle && <p className="mt-1 text-xs text-gray-500">{subtitle}</p>}
            {trend && (
                <div className="mt-2 flex items-center gap-1">
                    <span className="text-xs text-green-600">{trend}</span>
                    <span className="text-xs text-gray-400">vs yesterday</span>
                </div>
            )}
        </div>
    );
}

function SummaryItem({ label, value }: { label: string; value: number }) {
    return (
        <div className="text-center">
            <div className="text-lg font-bold text-gray-900">{value}</div>
            <div className="text-xs text-gray-500">{label}</div>
        </div>
    );
}