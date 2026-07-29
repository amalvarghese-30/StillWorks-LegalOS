// src/components/admin/SecurityCenter.tsx
import { motion } from "framer-motion";
import { Shield, Lock, UserCheck, FileText, AlertTriangle, Globe, Wifi, Key } from "lucide-react";
import { Badge } from "@/components/page";

export function SecurityCenter() {
    const stats = [
        { label: "Today's Logins", value: "47", icon: Shield, color: "bg-blue-50 text-blue-600" },
        { label: "Failed Login Attempts", value: "3", icon: Lock, color: "bg-red-50 text-red-600" },
        { label: "Document Downloads", value: "128", icon: FileText, color: "bg-amber-50 text-amber-600" },
        { label: "Confidential Docs Opened", value: "42", icon: UserCheck, color: "bg-purple-50 text-purple-600" },
        { label: "Permission Changes", value: "8", icon: Shield, color: "bg-indigo-50 text-indigo-600" },
        { label: "Blocked Attempts", value: "12", icon: AlertTriangle, color: "bg-red-50 text-red-600" },
        { label: "Suspicious Activity", value: "2", icon: AlertTriangle, color: "bg-orange-50 text-orange-600" },
        { label: "VPN Status", value: "Connected", icon: Globe, color: "bg-green-50 text-green-600" },
    ];

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Security Center</h3>
                <Badge tone="success" className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    MFA Enabled
                </Badge>
            </div>

            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                {stats.map((stat, index) => {
                    const Icon = stat.icon;
                    return (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.05 }}
                            className="p-3 rounded-lg border border-gray-100 hover:shadow-md transition-all"
                        >
                            <div className="flex items-center gap-2">
                                <div className={`rounded-lg p-1.5 ${stat.color}`}>
                                    <Icon className="h-4 w-4" />
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-gray-900">{stat.value}</p>
                                    <p className="text-[10px] text-gray-500">{stat.label}</p>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                    <Wifi className="h-3 w-3 text-green-500" />
                    All systems secure
                </span>
                <span className="flex items-center gap-1.5">
                    <Key className="h-3 w-3 text-green-500" />
                    Last security scan: 2 min ago
                </span>
            </div>
        </div>
    );
}