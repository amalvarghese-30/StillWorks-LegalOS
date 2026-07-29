// src/lib/dashboard.tsx
import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from "react";
import { useAuth } from "./auth";
import { FileText, MessageSquare, Gavel, CheckCircle2, Timer, UserPlus } from "lucide-react";

export type DashboardSummary = {
    greeting: string;
    date: string;
    hearingsThisWeek: number;
    openTasks: number;
    kpis: {
        billableHours: { value: number; trend: string; unit: string };
        openMatters: { value: number; trend: string };
        unbilledWip: { value: string; trend: string };
        slaBreaches: { value: number; trend: string };
    };
    priorityTasks: PriorityTask[];
    upcomingHearings: UpcomingHearing[];
    teamWorkload: TeamWorkload[];
    recentActivity: ActivityItem[];
    deadlines: Deadline[];
};

export type PriorityTask = {
    id: string;
    title: string;
    matter: string;
    due: string;
    priority: "High" | "Med" | "Low";
    owner: string;
    overdue: boolean;
    done: boolean;
};

export type UpcomingHearing = {
    day: string;
    mon: string;
    case: string;
    court: string;
    time: string;
    status: string;
    tone: "success" | "warning" | "neutral" | "danger" | "info";
};

export type TeamWorkload = {
    name: string;
    role: string;
    hours: number;
    cap: number;
};

export type ActivityItem = {
    icon: any;
    who: string;
    what: string;
    ref: string;
    when: string;
};

export type Deadline = {
    title: string;
    matter: string;
    days: number;
};

type DashboardContextValue = {
    data: DashboardSummary | null;
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    setDateRange: (range: "today" | "week" | "month") => void;
    dateRange: "today" | "week" | "month";
    activeTab: "me" | "team" | "firm";
    setActiveTab: (tab: "me" | "team" | "firm") => void;
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function DashboardProvider({ children }: { children: ReactNode }) {
    const { user, loading: authLoading } = useAuth();
    const [data, setData] = useState<DashboardSummary | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [dateRange, setDateRange] = useState<"today" | "week" | "month">("week");
    const [activeTab, setActiveTab] = useState<"me" | "team" | "firm">("me");

    const fetchDashboard = useCallback(async () => {
        if (authLoading) {
            return;
        }

        setLoading(true);
        setError(null);

        const fallbackUser = {
            firstName: "Priya",
            lastName: "Sharma",
            role: "senior_lawyer",
        };
        const resolvedUser = user ?? fallbackUser;

        try {
            // Try to fetch from API first
            const token = localStorage.getItem('token') || '';

            try {
                const response = await fetch(
                    `/api/dashboard/summary?range=${dateRange}&tab=${activeTab}`,
                    {
                        credentials: 'include',
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json',
                        }
                    }
                );

                if (response.ok) {
                    const result = await response.json();
                    if (result.success && result.data) {
                        setData(result.data);
                        setLoading(false);
                        return;
                    }
                }
            } catch (apiError) {
                // API failed, fall through to mock data
                console.warn('Dashboard API unavailable, using mock data:', apiError);
            }

            // Fallback to mock data
            const summary = generateMockDashboard(resolvedUser, dateRange, activeTab);
            setData(summary);
            setLoading(false);
        } catch (err) {
            console.error('Dashboard error:', err);
            setError(err instanceof Error ? err.message : 'Failed to load dashboard');
            setLoading(false);
        }
    }, [authLoading, user, dateRange, activeTab]);

    useEffect(() => {
        void fetchDashboard();
    }, [fetchDashboard]);

    const value: DashboardContextValue = {
        data,
        loading,
        error,
        refresh: fetchDashboard,
        setDateRange,
        dateRange,
        activeTab,
        setActiveTab,
    };

    return <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>;
}

// Default export for the hook - FIXES Fast Refresh
export default function useDashboard() {
    const context = useContext(DashboardContext);
    if (!context) {
        throw new Error("useDashboard must be used within a DashboardProvider");
    }
    return context;
}

// Named export for backward compatibility
export { useDashboard };

// ============================================
// MOCK DATA GENERATORS - Will be replaced with real API calls
// ============================================

function generateMockDashboard(
    user: { firstName: string; lastName: string; role: string },
    range: string,
    tab: string
): DashboardSummary {
    const firstName = user.firstName || "Priya";
    const hour = new Date().getHours();
    const timeOfDay = hour < 12 ? "morning" : hour < 17 ? "afternoon" : "evening";

    const taskMultiplier = range === "today" ? 1 : range === "week" ? 3 : 12;
    const hearingMultiplier = range === "today" ? 4 : range === "week" ? 8 : 16;

    return {
        greeting: `Good ${timeOfDay}, ${firstName}`,
        date: new Date().toLocaleDateString("en-IN", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
        }),
        hearingsThisWeek: 4 * hearingMultiplier,
        openTasks: 12 * taskMultiplier,
        kpis: {
            billableHours: {
                value: 24.5 * (range === "today" ? 0.2 : 1),
                trend: "+8%",
                unit: "h",
            },
            openMatters: {
                value: 37 * (range === "today" ? 0.3 : 1),
                trend: "+2",
            },
            unbilledWip: {
                value: `₹${(18.4 * (range === "today" ? 0.2 : 1)).toFixed(1)}L`,
                trend: "-4%",
            },
            slaBreaches: {
                value: 2,
                trend: "+1",
            },
        },
        priorityTasks: generatePriorityTasks(tab, range),
        upcomingHearings: generateHearings(tab),
        teamWorkload: generateTeamWorkload(tab),
        recentActivity: generateActivity(tab),
        deadlines: generateDeadlines(range),
    };
}

function generatePriorityTasks(tab: string, range: string): PriorityTask[] {
    const allTasks: PriorityTask[] = [
        {
            id: "T-8421",
            title: "Redline settlement agreement",
            matter: "Kaur v. Meridian Holdings",
            due: "Today, 5:00 PM",
            priority: "High",
            owner: "Priya Sharma",
            overdue: false,
            done: false,
        },
        {
            id: "T-8398",
            title: "File response to interrogatories",
            matter: "Aeon Labs — IP Portfolio",
            due: "Overdue by 1d",
            priority: "High",
            owner: "Rohan Mehta",
            overdue: true,
            done: false,
        },
        {
            id: "T-8377",
            title: "Draft NDA — Series B due diligence",
            matter: "Northwind Trading Co.",
            due: "Tomorrow",
            priority: "Med",
            owner: "Priya Sharma",
            overdue: false,
            done: false,
        },
        {
            id: "T-8355",
            title: "Client update call notes",
            matter: "Halcyon Estates dispute",
            due: "Thu 24 Jul",
            priority: "Med",
            owner: "Anika Rao",
            overdue: false,
            done: false,
        },
        {
            id: "T-8340",
            title: "Bundle exhibits for hearing",
            matter: "State v. Ramanathan",
            due: "Fri 25 Jul",
            priority: "High",
            owner: "Priya Sharma",
            overdue: false,
            done: false,
        },
        {
            id: "T-8299",
            title: "Review lease amendment",
            matter: "Northwind Trading Co.",
            due: "Mon 28 Jul",
            priority: "Low",
            owner: "Vikram Iyer",
            overdue: false,
            done: true,
        },
    ];

    if (tab === "team") {
        return allTasks;
    }

    if (tab === "firm") {
        return allTasks;
    }

    return allTasks.filter((t) => t.owner === "Priya Sharma");
}

function generateHearings(tab: string): UpcomingHearing[] {
    const allHearings: UpcomingHearing[] = [
        {
            day: "22",
            mon: "Jul",
            case: "Kaur v. Meridian Holdings",
            court: "Bombay HC · Court 14",
            time: "10:30",
            status: "Confirmed",
            tone: "success",
        },
        {
            day: "23",
            mon: "Jul",
            case: "State v. Ramanathan",
            court: "Sessions Court",
            time: "11:00",
            status: "Prep due",
            tone: "warning",
        },
        {
            day: "24",
            mon: "Jul",
            case: "Aeon Labs — IP",
            court: "IPAB",
            time: "14:15",
            status: "Confirmed",
            tone: "success",
        },
        {
            day: "28",
            mon: "Jul",
            case: "Halcyon Estates",
            court: "City Civil",
            time: "09:45",
            status: "Adjourned",
            tone: "neutral",
        },
    ];

    if (tab === "firm") {
        return [
            ...allHearings,
            {
                day: "29",
                mon: "Jul",
                case: "Zenith Motors MSA",
                court: "Commercial Court",
                time: "14:00",
                status: "Scheduled",
                tone: "info",
            },
        ];
    }

    return allHearings;
}

function generateTeamWorkload(tab: string): TeamWorkload[] {
    const allWorkload: TeamWorkload[] = [
        { name: "Priya Sharma", role: "Sr. Lawyer", hours: 34, cap: 40 },
        { name: "Rohan Mehta", role: "Lawyer", hours: 38, cap: 40 },
        { name: "Anika Rao", role: "Jr. Lawyer", hours: 42, cap: 40 },
        { name: "Vikram Iyer", role: "Associate", hours: 22, cap: 40 },
        { name: "Meera Nair", role: "Documentation", hours: 31, cap: 40 },
    ];

    if (tab === "me") {
        return allWorkload.filter((w) => w.name === "Priya Sharma");
    }

    if (tab === "firm") {
        return [
            ...allWorkload,
            { name: "Sarah Thomas", role: "Sr. Lawyer", hours: 28, cap: 40 },
            { name: "Amal Verma", role: "Paralegal", hours: 35, cap: 40 },
        ];
    }

    return allWorkload;
}

function generateActivity(tab: string): ActivityItem[] {
    const allActivity: ActivityItem[] = [
        { icon: FileText, who: "Rohan Mehta", what: "uploaded", ref: "Response_Interrogatories_v3.pdf", when: "12 min ago" },
        { icon: MessageSquare, who: "Anika Rao", what: "commented on", ref: "CS-2041", when: "38 min ago" },
        { icon: Gavel, who: "System", what: "logged hearing for", ref: "State v. Ramanathan", when: "1 hr ago" },
        { icon: CheckCircle2, who: "Priya Sharma", what: "closed task", ref: "T-8299", when: "2 hr ago" },
        { icon: Timer, who: "Vikram Iyer", what: "logged 2h to", ref: "CL-0087", when: "3 hr ago" },
    ];

    if (tab === "me") {
        return allActivity.filter((a) => a.who === "Priya Sharma" || a.who === "System");
    }

    if (tab === "firm") {
        return [
            ...allActivity,
            { icon: UserPlus, who: "Arvind Menon", what: "invited", ref: "Devika Bhat", when: "4 hr ago" },
            { icon: FileText, who: "Meera Nair", what: "shared", ref: "Witness_Statement_v2.docx", when: "5 hr ago" },
        ];
    }

    return allActivity;
}

function generateDeadlines(range: string): Deadline[] {
    const baseDeadlines: Deadline[] = [
        { title: "Statement of Claim", matter: "Kaur v. Meridian", days: 1 },
        { title: "Discovery response", matter: "Aeon Labs", days: 3 },
        { title: "Compliance filing", matter: "Northwind Trading", days: 5 },
        { title: "Written submissions", matter: "State v. Ramanathan", days: 6 },
    ];

    if (range === "today") {
        return baseDeadlines.filter((d) => d.days <= 1);
    }

    if (range === "month") {
        return [
            ...baseDeadlines,
            { title: "Expert report", matter: "Kaur v. Meridian", days: 14 },
            { title: "Mediation session", matter: "Halcyon Estates", days: 21 },
            { title: "Annual compliance review", matter: "Firm-wide", days: 28 },
        ];
    }

    return baseDeadlines;
}