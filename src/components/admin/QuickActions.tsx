// src/components/admin/QuickActions.tsx
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import {
    Briefcase,
    UserPlus,
    User,
    CheckSquare,
    Upload,
    Gavel,
    FileText,
    Send,
    CreditCard,
    Users,
    Scale,
} from "lucide-react";

export function QuickActions() {
    const actions = [
        { label: "Create Case", icon: Briefcase, to: "/cases/new", color: "bg-blue-500" },
        { label: "Create Client", icon: UserPlus, to: "/clients/new", color: "bg-green-500" },
        { label: "Assign Employee", icon: User, to: "/employees", color: "bg-purple-500" },
        { label: "Create Task", icon: CheckSquare, to: "/tasks", color: "bg-amber-500" },
        { label: "Upload Documents", icon: Upload, to: "/documents", color: "bg-indigo-500" },
        { label: "Schedule Hearing", icon: Gavel, to: "/calendar", color: "bg-red-500" },
        { label: "Generate Draft", icon: FileText, to: "/ai", color: "bg-teal-500" },
        { label: "Send Notice", icon: Send, to: "/documents", color: "bg-orange-500" },
        { label: "Create Invoice", icon: CreditCard, to: "/reports", color: "bg-pink-500" },
        { label: "Create Employee", icon: Users, to: "/employees/new", color: "bg-cyan-500" },
    ];

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Quick Actions</h3>
                <span className="text-xs text-gray-400">Admin only</span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {actions.map((action, index) => {
                    const Icon = action.icon;
                    return (
                        <motion.div
                            key={action.label}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: index * 0.03 }}
                        >
                            <Link
                                to={action.to}
                                className="flex flex-col items-center justify-center p-3 rounded-lg border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all text-center group"
                            >
                                <div className={`rounded-lg p-2.5 ${action.color.replace("bg-", "bg-")}/10 group-hover:${action.color.replace("bg-", "bg-")}/20 transition-colors`}>
                                    <Icon className={`h-5 w-5 ${action.color.replace("bg-", "text-")}`} />
                                </div>
                                <span className="text-xs font-medium text-gray-700 mt-1.5 leading-tight">
                                    {action.label}
                                </span>
                            </Link>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}