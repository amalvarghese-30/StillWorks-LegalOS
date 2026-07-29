// src/components/admin/DocumentPipeline.tsx
import { FileText, Upload, Scan, Bot, User, Eye, CheckCircle, Archive, ChevronRight } from "lucide-react";
import { Badge } from "@/components/page";
import type { Document } from "@/lib/adminData";

interface DocumentPipelineProps {
    documents: Document[];
}

const stages = [
    { id: "Uploaded", icon: Upload, label: "Uploaded", color: "bg-gray-100" },
    { id: "Scanning", icon: Scan, label: "Scanning", color: "bg-blue-100" },
    { id: "AI Processing", icon: Bot, label: "AI Processing", color: "bg-purple-100" },
    { id: "Assigned", icon: User, label: "Assigned", color: "bg-amber-100" },
    { id: "Review", icon: Eye, label: "Review", color: "bg-indigo-100" },
    { id: "Approved", icon: CheckCircle, label: "Approved", color: "bg-green-100" },
    { id: "Archived", icon: Archive, label: "Archived", color: "bg-gray-200" },
];

export function DocumentPipeline({ documents }: DocumentPipelineProps) {
    const stageCounts = stages.reduce((acc, stage) => {
        acc[stage.id] = documents.filter((d) => d.status === stage.id).length;
        return acc;
    }, {} as Record<string, number>);

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">Document Workflow</h3>
                <span className="text-xs text-gray-500">{documents.length} documents</span>
            </div>

            <div className="relative">
                <div className="absolute bottom-[30px] left-[30px] top-[30px] w-0.5 bg-gray-200" />

                <div className="space-y-4">
                    {stages.map((stage, index) => {
                        const Icon = stage.icon;
                        const count = stageCounts[stage.id] || 0;
                        const isActive = count > 0;

                        return (
                            <div key={stage.id} className="flex items-center gap-4">
                                <div className={`relative z-10 flex h-14 w-14 shrink-0 items-center justify-center rounded-full ${stage.color} ${isActive ? "ring-2 ring-blue-400" : ""}`}>
                                    <Icon className={`h-6 w-6 ${isActive ? "text-gray-700" : "text-gray-400"}`} />
                                    {count > 0 && (
                                        <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-blue-500 text-xs font-bold text-white">
                                            {count}
                                        </span>
                                    )}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="flex items-center gap-2">
                                        <span className={`font-medium ${isActive ? "text-gray-900" : "text-gray-400"}`}>{stage.label}</span>
                                        {isActive && (
                                            <Badge tone="primary" className="text-[10px]">
                                                {count} documents
                                            </Badge>
                                        )}
                                    </div>
                                    {isActive && (
                                        <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                                            <span className="truncate">{documents.filter((d) => d.status === stage.id).slice(0, 3).map((d) => d.name).join(", ")}</span>
                                            {count > 3 && <span>+{count - 3} more</span>}
                                        </div>
                                    )}
                                </div>

                                {index < stages.length - 1 && <ChevronRight className={`h-5 w-5 ${isActive ? "text-blue-400" : "text-gray-300"}`} />}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4 text-xs text-gray-400">
                <span>Real-time pipeline status</span>
                <span className="flex items-center gap-1.5">
                    <span className="h-1 w-1 rounded-full bg-green-500 animate-pulse" />
                    Auto-updating
                </span>
            </div>
        </div>
    );
}