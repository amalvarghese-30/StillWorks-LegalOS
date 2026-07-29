// src/components/admin/TicketCenter.tsx
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Filter, Check, X, Eye, Clock } from "lucide-react";
import { Avatar, Badge, Btn } from "@/components/page";
import type { Ticket } from "@/lib/adminData";

interface TicketCenterProps {
    tickets: Ticket[];
}

const typeColors = {
    "Document Access": "bg-blue-100 text-blue-700",
    "Case Access": "bg-purple-100 text-purple-700",
    "Leave Request": "bg-green-100 text-green-700",
    "System Access": "bg-amber-100 text-amber-700",
    "Permission Change": "bg-red-100 text-red-700",
};

const priorityColors = {
    Critical: "bg-red-100 text-red-700",
    High: "bg-amber-100 text-amber-700",
    Medium: "bg-blue-100 text-blue-700",
    Low: "bg-gray-100 text-gray-600",
};

export function TicketCenter({ tickets }: TicketCenterProps) {
    const [search, setSearch] = useState("");
    const [filterStatus, setFilterStatus] = useState<string>("All");
    const [filterPriority, setFilterPriority] = useState<string>("All");

    const filteredTickets = tickets.filter((t) => {
        const matchesSearch = t.subject.toLowerCase().includes(search.toLowerCase()) ||
            t.employee.toLowerCase().includes(search.toLowerCase());
        const matchesStatus = filterStatus === "All" || t.status === filterStatus;
        const matchesPriority = filterPriority === "All" || t.priority === filterPriority;
        return matchesSearch && matchesStatus && matchesPriority;
    });

    const stats = {
        total: tickets.length,
        open: tickets.filter((t) => t.status === "Open").length,
        inProgress: tickets.filter((t) => t.status === "In Progress").length,
        resolved: tickets.filter((t) => t.status === "Resolved").length,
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
                    <p className="text-xl font-bold text-amber-600">{stats.open}</p>
                    <p className="text-xs text-amber-500">Open</p>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded-lg">
                    <p className="text-xl font-bold text-blue-600">{stats.inProgress}</p>
                    <p className="text-xs text-blue-500">In Progress</p>
                </div>
                <div className="text-center p-2 bg-green-50 rounded-lg">
                    <p className="text-xl font-bold text-green-600">{stats.resolved}</p>
                    <p className="text-xs text-green-500">Resolved</p>
                </div>
            </div>

            {/* Search & Filters */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="flex-1 min-w-[200px] relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search tickets..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none"
                    />
                </div>
                <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none bg-white"
                >
                    <option value="All">All Status</option>
                    <option value="Open">Open</option>
                    <option value="In Progress">In Progress</option>
                    <option value="Resolved">Resolved</option>
                    <option value="Rejected">Rejected</option>
                </select>
                <select
                    value={filterPriority}
                    onChange={(e) => setFilterPriority(e.target.value)}
                    className="px-3 py-2 text-sm border border-gray-200 rounded-lg focus:border-blue-400 focus:outline-none bg-white"
                >
                    <option value="All">All Priority</option>
                    <option value="Critical">Critical</option>
                    <option value="High">High</option>
                    <option value="Medium">Medium</option>
                    <option value="Low">Low</option>
                </select>
                <Btn variant="outline" size="sm">
                    <Filter className="h-4 w-4" />
                </Btn>
            </div>

            {/* Ticket List */}
            <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {filteredTickets.map((ticket) => (
                    <motion.div
                        key={ticket.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="flex items-start gap-3 p-3 rounded-lg border border-gray-100 hover:border-gray-300 transition-colors"
                    >
                        <div className="flex-1 min-w-0">
                            <div className="flex items-center flex-wrap gap-2">
                                <span className="font-medium text-gray-900">{ticket.subject}</span>
                                <Badge tone="neutral" className="text-[10px]">
                                    {ticket.type}
                                </Badge>
                                <Badge tone={ticket.priority === "Critical" ? "danger" : ticket.priority === "High" ? "warning" : "neutral"} className="text-[10px]">
                                    {ticket.priority}
                                </Badge>
                                <Badge tone={ticket.status === "Resolved" ? "success" : ticket.status === "Rejected" ? "danger" : ticket.status === "In Progress" ? "info" : "neutral"} className="text-[10px]">
                                    {ticket.status}
                                </Badge>
                            </div>
                            <div className="flex items-center gap-3 mt-1 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                    <Avatar name={ticket.employee} size={16} />
                                    {ticket.employee}
                                </span>
                                <span>•</span>
                                <span className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {new Date(ticket.createdAt).toLocaleDateString()}
                                </span>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <Btn variant="ghost" size="sm" className="text-green-600 hover:text-green-700 hover:bg-green-50">
                                <Check className="h-4 w-4" />
                            </Btn>
                            <Btn variant="ghost" size="sm" className="text-red-600 hover:text-red-700 hover:bg-red-50">
                                <X className="h-4 w-4" />
                            </Btn>
                            <Btn variant="ghost" size="sm">
                                <Eye className="h-4 w-4" />
                            </Btn>
                        </div>
                    </motion.div>
                ))}
                {filteredTickets.length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                        No tickets found matching your filters.
                    </div>
                )}
            </div>
        </div>
    );
}