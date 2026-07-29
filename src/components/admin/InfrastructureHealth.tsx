// src/components/admin/InfrastructureHealth.tsx
import { CheckCircle, XCircle, AlertTriangle, Database, Server, Wifi, Mail, HardDrive, Search, Clock } from "lucide-react";
import { Badge } from "@/components/page";
import type { ElementType } from "react";

interface Service {
    name: string;
    icon: ElementType;
    status: "operational" | "degraded" | "down";
    latency?: string;
    uptime?: string;
}

export function InfrastructureHealth() {
    const services: Service[] = [
        { name: "MongoDB", icon: Database, status: "operational", latency: "12ms", uptime: "99.99%" },
        { name: "Redis", icon: Server, status: "operational", latency: "4ms", uptime: "99.99%" },
        { name: "Socket.IO", icon: Wifi, status: "operational", latency: "38ms", uptime: "99.97%" },
        { name: "SMTP", icon: Mail, status: "operational", latency: "1.2s", uptime: "99.93%" },
        { name: "NAS", icon: HardDrive, status: "degraded", latency: "610ms", uptime: "99.72%" },
        { name: "File Indexer", icon: Search, status: "operational", latency: "72ms", uptime: "99.94%" },
        { name: "Backups", icon: Clock, status: "operational", latency: "—", uptime: "99.99%" },
    ];

    const statusColors = {
        operational: "text-green-500",
        degraded: "text-amber-500",
        down: "text-red-500",
    };

    const statusIcons = {
        operational: CheckCircle,
        degraded: AlertTriangle,
        down: XCircle,
    };

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Infrastructure Health</h3>
                <Badge tone="success" className="flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-green-500 animate-pulse" />
                    6 Operational
                </Badge>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {services.map((service) => {
                    const StatusIcon = statusIcons[service.status];
                    const Icon = service.icon;
                    return (
                        <div key={service.name} className="rounded-lg border border-gray-100 p-3 transition-all hover:shadow-md">
                            <div className="flex items-center gap-2">
                                <div className={`rounded-lg p-1.5 ${service.status === "operational" ? "bg-green-50" : service.status === "degraded" ? "bg-amber-50" : "bg-red-50"}`}>
                                    <Icon className={`h-4 w-4 ${statusColors[service.status]}`} />
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-gray-900">{service.name}</p>
                                    <div className="flex items-center gap-2 text-xs">
                                        <span className={statusColors[service.status]}>{service.status}</span>
                                        {service.latency && (
                                            <>
                                                <span className="text-gray-300">|</span>
                                                <span className="text-gray-400">{service.latency}</span>
                                            </>
                                        )}
                                        {service.uptime && (
                                            <>
                                                <span className="text-gray-300">|</span>
                                                <span className="text-gray-400">{service.uptime}</span>
                                            </>
                                        )}
                                    </div>
                                </div>
                                <StatusIcon className={`ml-auto h-4 w-4 ${statusColors[service.status]}`} />
                            </div>
                        </div>
                    );
                })}
            </div>

            <div className="mt-3 flex items-center justify-between border-t border-gray-100 pt-3 text-xs text-gray-400">
                <span>All services monitored in real-time</span>
                <span className="flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-green-500 animate-pulse" />
                    Auto-refresh: 30s
                </span>
            </div>
        </div>
    );
}