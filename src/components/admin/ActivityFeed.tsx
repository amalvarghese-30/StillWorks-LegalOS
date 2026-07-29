// src/components/admin/ActivityFeed.tsx
import { FileText, Upload, CheckCircle, Lock, Check, Play, Users, Clock } from "lucide-react";
import type { ActivityEvent } from "@/lib/adminData";

const iconMap = {
    draft: FileText,
    upload: Upload,
    complete: CheckCircle,
    request: Lock,
    approve: Check,
    start: Play,
    meeting: Users,
};

interface ActivityFeedProps {
    events: ActivityEvent[];
}

export function ActivityFeed({ events }: ActivityFeedProps) {
    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Live Feed</h3>
                <span className="flex items-center gap-1.5 text-xs text-gray-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    Live
                </span>
            </div>

            <div className="max-h-[400px] space-y-2 overflow-y-auto pr-2">
                {events.map((event) => {
                    const Icon = iconMap[event.icon] || Clock;
                    return (
                        <div key={event.id} className="flex items-start gap-3 rounded-lg p-2 transition-colors hover:bg-gray-50">
                            <div className="mt-0.5 flex-shrink-0">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100 text-gray-600">
                                    <Icon className="h-4 w-4" />
                                </div>
                            </div>
                            <div className="min-w-0 flex-1">
                                <p className="text-sm text-gray-700">
                                    <span className="font-medium">{event.employee}</span>
                                    <span className="text-gray-500"> {event.action} </span>
                                    <span className="font-medium text-gray-900">{event.target}</span>
                                </p>
                                {event.case && <p className="mt-0.5 text-xs text-gray-400">Case: {event.case}</p>}
                            </div>
                            <div className="flex-shrink-0 text-xs text-gray-400">{event.time}</div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}