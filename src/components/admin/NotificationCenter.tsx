// src/components/admin/NotificationCenter.tsx
import { useState } from "react";
import { Bell, X, Check, Clock, AlertCircle, FileText, UserPlus, Briefcase, HardDrive } from "lucide-react";
import { Badge, Btn } from "@/components/page";
import type { NotificationEvent } from "@/lib/adminData";

interface NotificationCenterProps {
    notifications: NotificationEvent[];
}

const iconMap: Record<NotificationEvent["type"], typeof Bell> = {
    ticket: AlertCircle,
    login: UserPlus,
    assignment: Briefcase,
    upload: FileText,
    approval: Check,
    deadline: Clock,
    storage: HardDrive,
};

const priorityColors: Record<NotificationEvent["priority"], string> = {
    Critical: "border-red-400 bg-red-50",
    High: "border-amber-400 bg-amber-50",
    Medium: "border-blue-400 bg-blue-50",
    Low: "border-gray-300 bg-gray-50",
};

export function NotificationCenter({ notifications }: NotificationCenterProps) {
    const [dismissed, setDismissed] = useState<Set<string>>(new Set());

    const visibleNotifications = notifications.filter((n) => !dismissed.has(n.id));

    const markAllRead = () => {
        const allIds = new Set(visibleNotifications.map((n) => n.id));
        setDismissed(allIds);
    };

    const dismissOne = (id: string) => {
        setDismissed((prev) => new Set(prev).add(id));
    };

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <Bell className="h-5 w-5 text-gray-500" />
                    <h3 className="text-sm font-semibold text-gray-700">Realtime Notifications</h3>
                    <Badge tone="primary" className="text-[10px]">
                        {visibleNotifications.length} new
                    </Badge>
                </div>
                <div className="flex items-center gap-2">
                    <Btn variant="ghost" size="sm" onClick={markAllRead}>
                        <Check className="h-3.5 w-3.5" /> Mark all read
                    </Btn>
                </div>
            </div>

            <div className="max-h-[350px] space-y-2 overflow-y-auto">
                {visibleNotifications.map((notification) => {
                    const Icon = iconMap[notification.type] || Bell;
                    return (
                        <div key={notification.id} className={`flex items-start gap-3 rounded-lg border-l-4 p-3 ${priorityColors[notification.priority]} transition-all hover:shadow-sm`}>
                            <div className={`mt-0.5 flex-shrink-0 rounded-lg p-1.5 ${notification.priority === "Critical" ? "bg-red-100" : notification.priority === "High" ? "bg-amber-100" : notification.priority === "Medium" ? "bg-blue-100" : "bg-gray-100"}`}>
                                <Icon className={`h-4 w-4 ${notification.priority === "Critical" ? "text-red-600" : notification.priority === "High" ? "text-amber-600" : notification.priority === "Medium" ? "text-blue-600" : "text-gray-500"}`} />
                            </div>
                            <div className="min-w-0 flex-1">
                                <div className="flex items-center gap-2">
                                    <p className="text-sm font-medium text-gray-900">{notification.title}</p>
                                    <Badge tone={notification.priority === "Critical" ? "danger" : notification.priority === "High" ? "warning" : "neutral"} className="text-[10px]">
                                        {notification.priority}
                                    </Badge>
                                </div>
                                <p className="mt-0.5 text-xs text-gray-500">{notification.description}</p>
                                <p className="mt-1 text-[10px] text-gray-400">{notification.time}</p>
                            </div>
                            <button onClick={() => dismissOne(notification.id)} className="flex-shrink-0 rounded p-1 transition-colors hover:bg-gray-100">
                                <X className="h-3.5 w-3.5 text-gray-400" />
                            </button>
                        </div>
                    );
                })}

                {visibleNotifications.length === 0 && (
                    <div className="py-8 text-center text-gray-500">
                        <Bell className="mx-auto mb-2 h-8 w-8 text-gray-300" />
                        <p className="text-sm">No new notifications</p>
                        <p className="text-xs text-gray-400">You're all caught up!</p>
                    </div>
                )}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400">
                <span className="flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-green-500 animate-pulse" />
                    Live feed
                </span>
                <span>Auto-refresh: 8s</span>
            </div>
        </div>
    );
}