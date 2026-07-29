// src/components/admin/AuditTrail.tsx
import { useState } from "react";
import { Search, Filter, ChevronDown, ChevronUp } from "lucide-react";
import { Badge, Btn } from "@/components/page";
import type { AuditLog } from "@/lib/adminData";

interface AuditTrailProps {
    logs: AuditLog[];
}

const riskColors = {
    high: "bg-red-100 text-red-700",
    medium: "bg-amber-100 text-amber-700",
    low: "bg-green-100 text-green-700",
};

export function AuditTrail({ logs }: AuditTrailProps) {
    const [search, setSearch] = useState("");
    const [expanded, setExpanded] = useState<string | null>(null);

    const filteredLogs = logs.filter((log) =>
        log.user.toLowerCase().includes(search.toLowerCase()) ||
        log.action.toLowerCase().includes(search.toLowerCase()) ||
        log.resource.toLowerCase().includes(search.toLowerCase())
    );

    const getRiskLevel = (score: number) => {
        if (score >= 70) return "high";
        if (score >= 40) return "medium";
        return "low";
    };

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Audit Trail</h3>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search audit logs..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="rounded-lg border border-gray-200 py-1.5 pl-9 pr-3 text-sm focus:border-blue-400 focus:outline-none"
                        />
                    </div>
                    <Btn variant="ghost" size="sm">
                        <Filter className="h-4 w-4" />
                    </Btn>
                </div>
            </div>

            <div className="max-h-[400px] space-y-2 overflow-y-auto">
                {filteredLogs.slice(0, 20).map((log) => {
                    const risk = getRiskLevel(log.riskScore);
                    return (
                        <div key={log.id} className="rounded-lg border border-gray-100 transition-colors hover:bg-gray-50">
                            <div className="flex cursor-pointer items-center gap-3 p-3" onClick={() => setExpanded(expanded === log.id ? null : log.id)}>
                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className="text-sm font-medium text-gray-900">{log.user}</span>
                                        <span className="text-sm text-gray-500">{log.action}</span>
                                        <span className="text-sm font-medium text-gray-700">{log.resource}</span>
                                    </div>
                                    <div className="mt-1 flex items-center gap-3 text-xs text-gray-400">
                                        <span>{new Date(log.timestamp).toLocaleString()}</span>
                                        <span>•</span>
                                        <span>{log.ipAddress}</span>
                                        <span>•</span>
                                        <span>{log.location}</span>
                                    </div>
                                </div>
                                <Badge tone={risk === "high" ? "danger" : risk === "medium" ? "warning" : "neutral"} className="text-[10px]">
                                    Risk {log.riskScore}
                                </Badge>
                                {expanded === log.id ? <ChevronUp className="h-4 w-4 text-gray-400" /> : <ChevronDown className="h-4 w-4 text-gray-400" />}
                            </div>

                            {expanded === log.id && (
                                <div className="border-t border-gray-100 px-3 pb-3 pt-1">
                                    <div className="grid grid-cols-2 gap-2 text-xs text-gray-500">
                                        <div>
                                            <span className="font-medium text-gray-700">Device:</span> {log.device}
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700">Location:</span> {log.location}
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700">IP:</span> {log.ipAddress}
                                        </div>
                                        <div>
                                            <span className="font-medium text-gray-700">Risk Score:</span> {log.riskScore}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400">
                <span>Showing {Math.min(20, filteredLogs.length)} of {filteredLogs.length} entries</span>
                <span className="flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-green-500 animate-pulse" />
                    Immutable audit trail
                </span>
            </div>
        </div>
    );
}