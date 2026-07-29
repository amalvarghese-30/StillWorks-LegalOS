// src/components/admin/FirmAnalytics.tsx
import { useState } from "react";
import {
    TrendingUp,
    Building2,
    PieChart,
    LineChart,
} from "lucide-react";
import { Badge } from "@/components/page";

export function FirmAnalytics() {
    const [timeRange, setTimeRange] = useState<"week" | "month" | "quarter">("month");

    const data = {
        cases: [
            { label: "Litigation", value: 142, color: "bg-blue-500" },
            { label: "Corporate", value: 98, color: "bg-green-500" },
            { label: "Property", value: 76, color: "bg-amber-500" },
            { label: "Family", value: 54, color: "bg-purple-500" },
            { label: "Criminal", value: 42, color: "bg-red-500" },
            { label: "Tax", value: 28, color: "bg-indigo-500" },
        ],
        monthlyHours: [142, 168, 155, 192, 214, 198, 184, 210, 198, 182, 196, 204],
        monthlyRevenue: [12.4, 14.2, 13.8, 16.4, 18.2, 17.6, 16.8, 18.8, 17.2, 15.6, 17.4, 18.6],
        departments: [
            { name: "Litigation", workload: 88, employees: 14 },
            { name: "Corporate", workload: 74, employees: 8 },
            { name: "Property", workload: 92, employees: 6 },
            { name: "Family", workload: 61, employees: 4 },
            { name: "Criminal", workload: 55, employees: 3 },
            { name: "Tax", workload: 68, employees: 3 },
        ],
    };

    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    const maxHours = Math.max(...data.monthlyHours);
    const maxRevenue = Math.max(...data.monthlyRevenue);

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Firm Analytics</h3>
                <div className="flex gap-1">
                    {["week", "month", "quarter"].map((range) => (
                        <button
                            key={range}
                            onClick={() => setTimeRange(range as "week" | "month" | "quarter")}
                            className={`rounded px-2.5 py-1 text-xs font-medium transition-colors ${timeRange === range ? "bg-blue-50 text-blue-600" : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"}`}
                        >
                            {range.charAt(0).toUpperCase() + range.slice(1)}
                        </button>
                    ))}
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <div className="rounded-lg border border-gray-100 p-3">
                    <div className="mb-3 flex items-center gap-2">
                        <PieChart className="h-4 w-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">Case Categories</span>
                    </div>
                    <div className="space-y-1.5">
                        {data.cases.map((cat) => (
                            <div key={cat.label}>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-gray-600">{cat.label}</span>
                                    <span className="font-medium text-gray-900">{cat.value}</span>
                                </div>
                                <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                    <div className={`h-full rounded-full ${cat.color}`} style={{ width: `${(cat.value / 200) * 100}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="rounded-lg border border-gray-100 p-3">
                    <div className="mb-3 flex items-center gap-2">
                        <LineChart className="h-4 w-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">Monthly Billable Hours</span>
                    </div>
                    <div className="flex h-24 items-end gap-1">
                        {data.monthlyHours.map((hours, i) => (
                            <div
                                key={i}
                                className="flex-1 min-w-[8px] rounded-sm bg-blue-400 transition-colors hover:bg-blue-500"
                                style={{ height: `${(hours / maxHours) * 100}%` }}
                                title={`${months[i]}: ${hours}h`}
                            />
                        ))}
                    </div>
                    <div className="mt-1 flex justify-between text-[9px] text-gray-400">
                        <span>Jan</span>
                        <span>Jun</span>
                        <span>Dec</span>
                    </div>
                </div>

                <div className="rounded-lg border border-gray-100 p-3">
                    <div className="mb-3 flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">Monthly Revenue (₹ L)</span>
                    </div>
                    <div className="flex h-24 items-end gap-1">
                        {data.monthlyRevenue.map((revenue, i) => (
                            <div
                                key={i}
                                className="flex-1 min-w-[8px] rounded-sm bg-green-400 transition-colors hover:bg-green-500"
                                style={{ height: `${(revenue / maxRevenue) * 100}%` }}
                                title={`${months[i]}: ₹${revenue}L`}
                            />
                        ))}
                    </div>
                    <div className="mt-1 flex justify-between text-[9px] text-gray-400">
                        <span>Jan</span>
                        <span>Jun</span>
                        <span>Dec</span>
                    </div>
                </div>

                <div className="rounded-lg border border-gray-100 p-3">
                    <div className="mb-3 flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-gray-500" />
                        <span className="text-xs font-medium text-gray-600">Department Workload</span>
                    </div>
                    <div className="space-y-1.5">
                        {data.departments.map((dept) => (
                            <div key={dept.name}>
                                <div className="flex items-center justify-between text-xs">
                                    <span className="text-gray-600">{dept.name}</span>
                                    <span className="font-medium text-gray-900">{dept.workload}%</span>
                                </div>
                                <div className="mt-0.5 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                    <div className={`h-full rounded-full ${dept.workload >= 85 ? "bg-red-500" : dept.workload >= 70 ? "bg-amber-500" : "bg-green-500"}`} style={{ width: `${dept.workload}%` }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400">
                <span>Analytics updated in real-time</span>
                <Badge tone="neutral" className="text-[10px]">
                    {timeRange.charAt(0).toUpperCase() + timeRange.slice(1)} view
                </Badge>
            </div>
        </div>
    );
}