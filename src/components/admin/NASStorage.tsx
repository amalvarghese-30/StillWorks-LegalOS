// src/components/admin/NASStorage.tsx
import { useState } from "react";
import { FileText, CheckCircle, AlertCircle } from "lucide-react";
import { Badge } from "@/components/page";

export function NASStorage() {
    const [storageData] = useState({
        total: 5120,
        used: 1224,
        free: 3896,
        snapshots: 12,
        replication: "Active",
        dailyBackup: "Success",
        weeklyBackup: "Success",
        failedJobs: 0,
    });

    const recentUploads = [
        { name: "Motion_to_Dismiss_v4.pdf", size: "412 KB", time: "12 min ago", user: "Rohan Mehta" },
        { name: "Witness_Statement.docx", size: "2.1 MB", time: "38 min ago", user: "Priya Sharma" },
        { name: "Exhibits_Bundle.zip", size: "14.2 MB", time: "1 hr ago", user: "Meera Nair" },
        { name: "Discovery_Response.pdf", size: "1.8 MB", time: "2 hr ago", user: "Anika Rao" },
    ];

    const usedPercent = (storageData.used / storageData.total) * 100;

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <h3 className="text-sm font-semibold text-gray-700">NAS Storage</h3>
                <Badge tone={storageData.failedJobs === 0 ? "success" : "danger"} className="flex items-center gap-1.5">
                    {storageData.failedJobs === 0 ? <CheckCircle className="h-3 w-3" /> : <AlertCircle className="h-3 w-3" />}
                    {storageData.failedJobs === 0 ? "All systems healthy" : `${storageData.failedJobs} jobs failed`}
                </Badge>
            </div>

            <div className="mb-4">
                <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Storage Usage</span>
                    <span className="font-medium text-gray-900">{storageData.used} GB / {storageData.total} GB</span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-gray-100">
                    <div className={`h-full rounded-full ${usedPercent > 90 ? "bg-red-500" : usedPercent > 75 ? "bg-amber-500" : "bg-blue-500"}`} style={{ width: `${usedPercent}%` }} />
                </div>
                <div className="mt-1 flex justify-between text-xs text-gray-400">
                    <span>{storageData.free} GB free</span>
                    <span>{usedPercent.toFixed(1)}% used</span>
                </div>
            </div>

            <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
                <div className="rounded-lg bg-gray-50 p-2 text-center">
                    <p className="text-sm font-bold text-gray-900">{storageData.snapshots}</p>
                    <p className="text-[10px] text-gray-500">Snapshots</p>
                </div>
                <div className="rounded-lg bg-green-50 p-2 text-center">
                    <p className="text-sm font-bold text-green-600">{storageData.replication}</p>
                    <p className="text-[10px] text-green-500">Replication</p>
                </div>
                <div className="rounded-lg bg-green-50 p-2 text-center">
                    <p className="text-sm font-bold text-green-600">{storageData.dailyBackup}</p>
                    <p className="text-[10px] text-green-500">Daily Backup</p>
                </div>
                <div className="rounded-lg bg-green-50 p-2 text-center">
                    <p className="text-sm font-bold text-green-600">{storageData.weeklyBackup}</p>
                    <p className="text-[10px] text-green-500">Weekly Backup</p>
                </div>
                <div className="rounded-lg bg-gray-50 p-2 text-center">
                    <p className="text-sm font-bold text-gray-900">{storageData.failedJobs}</p>
                    <p className="text-[10px] text-gray-500">Failed Jobs</p>
                </div>
                <div className="rounded-lg bg-blue-50 p-2 text-center">
                    <p className="text-sm font-bold text-blue-600">Active</p>
                    <p className="text-[10px] text-blue-500">Replication</p>
                </div>
            </div>

            <div className="border-t border-gray-100 pt-3">
                <p className="mb-2 text-xs font-medium text-gray-500">Recent Uploads</p>
                <div className="space-y-1.5">
                    {recentUploads.map((file) => (
                        <div key={file.name} className="flex items-center gap-2 rounded p-1.5 transition-colors hover:bg-gray-50">
                            <FileText className="h-3.5 w-3.5 text-gray-400" />
                            <span className="flex-1 truncate text-sm text-gray-600">{file.name}</span>
                            <span className="text-xs text-gray-400">{file.size}</span>
                            <span className="text-xs text-gray-300">•</span>
                            <span className="text-xs text-gray-400">{file.user}</span>
                            <span className="text-xs text-gray-300">•</span>
                            <span className="text-xs text-gray-400">{file.time}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}