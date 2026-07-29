// src/components/admin/KPICard.tsx
import type { ElementType } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface KPICardProps {
    label: string;
    value: string | number;
    icon: ElementType;
    color: "blue" | "green" | "indigo" | "amber" | "purple" | "orange" | "red" | "gray";
    trend?: string;
    subtitle?: string;
}

const colorClasses = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    indigo: "bg-indigo-50 text-indigo-600",
    amber: "bg-amber-50 text-amber-600",
    purple: "bg-purple-50 text-purple-600",
    orange: "bg-orange-50 text-orange-600",
    red: "bg-red-50 text-red-600",
    gray: "bg-gray-50 text-gray-600",
};

export function KPICard({ label, value, icon: Icon, color, trend, subtitle }: KPICardProps) {
    const trendValue = trend ? Number.parseInt(trend, 10) : 0;
    const TrendIcon = trendValue > 0 ? TrendingUp : trendValue < 0 ? TrendingDown : Minus;
    const trendColor = trendValue > 0 ? "text-green-600" : trendValue < 0 ? "text-red-600" : "text-gray-400";

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4 transition-shadow hover:shadow-md">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-gray-500">{label}</p>
                    <p className="mt-1 text-xl font-bold text-gray-900">{value}</p>
                </div>
                <div className={`rounded-lg p-2 ${colorClasses[color]}`}>
                    <Icon className="h-4 w-4" />
                </div>
            </div>
            {subtitle && <p className="mt-1 text-xs text-gray-500">{subtitle}</p>}
            {trend && (
                <div className="mt-2 flex items-center gap-1">
                    <TrendIcon className={`h-3 w-3 ${trendColor}`} />
                    <span className={`text-xs font-medium ${trendColor}`}>{trend}</span>
                    <span className="text-xs text-gray-400">vs yesterday</span>
                </div>
            )}
        </div>
    );
}