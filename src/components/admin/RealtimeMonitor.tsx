// src/components/admin/RealtimeMonitor.tsx
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Avatar, Badge } from "@/components/page";
import type { Employee } from "@/lib/adminData";

interface RealtimeMonitorProps {
    employees: Employee[];
}

const statusColors = {
    online: "bg-green-500",
    offline: "bg-gray-400",
    in_court: "bg-purple-500",
    busy: "bg-amber-500",
    idle: "bg-blue-400",
};

const statusIcons = {
    online: "🟢",
    offline: "⚪",
    in_court: "⚖️",
    busy: "🔴",
    idle: "💤",
};

const statusLabels = {
    online: "Online",
    offline: "Offline",
    in_court: "In Court",
    busy: "Busy",
    idle: "Idle",
};

export function RealtimeMonitor({ employees }: RealtimeMonitorProps) {
    const [time, setTime] = useState(new Date());

    useEffect(() => {
        const interval = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(interval);
    }, []);

    const activeEmployees = employees.filter((e) => e.status !== "offline");

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Realtime Work Monitor</h3>
                <div className="flex items-center gap-3">
                    <span className="flex items-center gap-1.5 text-xs text-gray-500">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                        {activeEmployees.length} active
                    </span>
                    <span className="text-xs text-gray-400">{time.toLocaleTimeString()}</span>
                </div>
            </div>

            <div className="space-y-2 max-h-[400px] overflow-y-auto">
                {employees.slice(0, 15).map((employee, index) => (
                    <motion.div
                        key={employee.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="flex items-center gap-3 p-2 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <div className="relative">
                            <Avatar name={employee.name} size={32} />
                            <span className={`absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full ring-2 ring-white ${statusColors[employee.status]}`} />
                        </div>

                        <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                                <span className="font-medium text-gray-900 text-sm">{employee.name}</span>
                                <Badge tone="neutral" className="text-[10px]">{employee.role}</Badge>
                            </div>
                            <div className="flex items-center gap-3 text-xs text-gray-500">
                                <span className="flex items-center gap-1">
                                    {statusIcons[employee.status]} {statusLabels[employee.status]}
                                </span>
                                <span>•</span>
                                <span>{employee.currentTask || "No task"}</span>
                                {employee.currentCase && (
                                    <>
                                        <span>•</span>
                                        <span className="text-gray-400">{employee.currentCase}</span>
                                    </>
                                )}
                            </div>
                        </div>

                        <div className="flex items-center gap-3 text-xs">
                            <div className="text-right">
                                <div className="text-gray-500">Progress</div>
                                <div className="font-medium text-gray-700">{employee.taskProgress}%</div>
                            </div>
                            <div className="w-16">
                                <div className="h-1.5 w-full rounded-full bg-gray-100 overflow-hidden">
                                    <div
                                        className={`h-full rounded-full ${employee.taskProgress >= 80 ? "bg-green-500" :
                                            employee.taskProgress >= 50 ? "bg-amber-500" :
                                                "bg-blue-500"
                                            }`}
                                        style={{ width: `${employee.taskProgress}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                ))}
            </div>

            <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                <span>Showing {Math.min(15, employees.length)} of {employees.length} employees</span>
                <span className="flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-green-500 animate-pulse" />
                    Auto-refreshing
                </span>
            </div>
        </div>
    );
}