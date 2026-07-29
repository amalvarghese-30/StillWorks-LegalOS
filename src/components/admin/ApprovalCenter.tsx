// src/components/admin/ApprovalCenter.tsx
import { useState } from "react";
import { motion } from "framer-motion";
import { Check, X, Eye, Clock, FileText, Users, Briefcase, FileCheck, CreditCard } from "lucide-react";
import { Badge, Btn } from "@/components/page";
import type { Approval } from "@/lib/adminData";

interface ApprovalCenterProps {
    approvals: Approval[];
}

const typeIcons = {
    Document: FileText,
    Draft: FileText,
    Employee: Users,
    Client: Briefcase,
    "Case Closure": FileCheck,
    Invoice: CreditCard,
};

const typeColors = {
    Document: "bg-blue-100 text-blue-700",
    Draft: "bg-purple-100 text-purple-700",
    Employee: "bg-green-100 text-green-700",
    Client: "bg-amber-100 text-amber-700",
    "Case Closure": "bg-indigo-100 text-indigo-700",
    Invoice: "bg-red-100 text-red-700",
};

export function ApprovalCenter({ approvals }: ApprovalCenterProps) {
    const [filter, setFilter] = useState<string>("All");

    const pendingApprovals = approvals.filter((a) => a.status === "Pending");
    const filteredApprovals = filter === "All" ? approvals : approvals.filter((a) => a.status === filter);

    const stats = {
        total: approvals.length,
        pending: pendingApprovals.length,
        approved: approvals.filter((a) => a.status === "Approved").length,
        rejected: approvals.filter((a) => a.status === "Rejected").length,
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            {/* Stats */}
            <div className="grid grid-cols-4 gap-3 mb-4">
                <div className="text-center p-2 bg-gray-50 rounded-lg">
                    <p className="text-xl font-bold text-gray-900">{stats.total}</p>
                    <p className="text-xs text-gray-500">Total</p>
                </div>
                <div className="text-center p-2 bg-amber-50 rounded-lg">
                    <p className="text-xl font-bold text-amber-600">{stats.pending}</p>
                    <p className="text-xs text-amber-500">Pending</p>
                </div>
                <div className="text-center p-2 bg-green-50 rounded-lg">
                    <p className="text-xl font-bold text-green-600">{stats.approved}</p>
                    <p className="text-xs text-green-500">Approved</p>
                </div>
                <div className="text-center p-2 bg-red-50 rounded-lg">
                    <p className="text-xl font-bold text-red-600">{stats.rejected}</p>
                    <p className="text-xs text-red-500">Rejected</p>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-1 mb-4 border-b border-gray-200">
                {["All", "Pending", "Approved", "Rejected"].map((tab) => (
                    <button
                        key={tab}
                        onClick={() => setFilter(tab)}
                        className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 ${filter === tab
                            ? "border-blue-500 text-blue-600"
                            : "border-transparent text-gray-500 hover:text-gray-700"
                            }`}
                    >
                        {tab}
                        {tab === "All" && (
                            <span className="ml-1.5 text-xs text-gray-400">({stats.total})</span>
                        )}
                        {tab === "Pending" && (
                            <span className="ml-1.5 text-xs text-amber-400">({stats.pending})</span>
                        )}
                        {tab === "Approved" && (
                            <span className="ml-1.5 text-xs text-green-400">({stats.approved})</span>
                        )}
                        {tab === "Rejected" && (
                            <span className="ml-1.5 text-xs text-red-400">({stats.rejected})</span>
                        )}
                    </button>
                ))}
            </div>

            {/* Approval Cards */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                {filteredApprovals.map((approval) => {
                    const Icon = typeIcons[approval.type] || FileText;
                    return (
                        <motion.div
                            key={approval.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.02 }}
                            className="p-4 rounded-lg border border-gray-200 hover:shadow-md transition-all cursor-pointer"
                        >
                            <div className="flex items-start justify-between">
                                <div className="flex items-center gap-2">
                                    <div className={`rounded-lg p-2 ${typeColors[approval.type]}`}>
                                        <Icon className="h-4 w-4" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-gray-900">{approval.title}</p>
                                        <p className="text-xs text-gray-500">By {approval.requester}</p>
                                    </div>
                                </div>
                                <Badge tone={approval.status === "Pending" ? "warning" : approval.status === "Approved" ? "success" : "danger"} className="text-[10px]">
                                    {approval.status}
                                </Badge>
                            </div>

                            <div className="mt-3 flex items-center gap-3 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {new Date(approval.createdAt).toLocaleDateString()}
                                </span>
                                <Badge tone={approval.priority === "Critical" ? "danger" : approval.priority === "High" ? "warning" : "neutral"} className="text-[10px]">
                                    {approval.priority}
                                </Badge>
                            </div>

                            <div className="mt-3 flex items-center gap-2">
                                <Btn variant="primary" size="sm" className="flex-1">
                                    <Check className="h-3.5 w-3.5" /> Approve
                                </Btn>
                                <Btn variant="outline" size="sm" className="flex-1">
                                    <X className="h-3.5 w-3.5" /> Reject
                                </Btn>
                                <Btn variant="ghost" size="sm">
                                    <Eye className="h-3.5 w-3.5" />
                                </Btn>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}