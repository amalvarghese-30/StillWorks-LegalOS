// src/components/admin/CaseTable.tsx
import { useState } from "react";
import { ChevronDown, ChevronUp, Eye, FileText, CheckSquare, Clock } from "lucide-react";
import { Badge, Btn } from "@/components/page";
import type { Case } from "@/lib/adminData";

interface CaseTableProps {
    cases: Case[];
}

export function CaseTable({ cases }: CaseTableProps) {
    const [expandedRow, setExpandedRow] = useState<string | null>(null);
    const [sortField, setSortField] = useState<keyof Case>("number");
    const [sortDirection, setSortDirection] = useState<"asc" | "desc">("asc");
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 10;

    const sortedCases = [...cases].sort((a, b) => {
        const aVal = a[sortField];
        const bVal = b[sortField];
        if (aVal < bVal) return sortDirection === "asc" ? -1 : 1;
        if (aVal > bVal) return sortDirection === "asc" ? 1 : -1;
        return 0;
    });

    const paginatedCases = sortedCases.slice(
        (currentPage - 1) * pageSize,
        currentPage * pageSize
    );

    const totalPages = Math.ceil(sortedCases.length / pageSize);

    const handleSort = (field: keyof Case) => {
        if (field === sortField) {
            setSortDirection(sortDirection === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortDirection("asc");
        }
    };

    const getRiskColor = (risk: Case["risk"]) => {
        switch (risk) {
            case "Critical": return "danger";
            case "High": return "warning";
            case "Medium": return "info";
            case "Low": return "neutral";
        }
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                        <tr>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort("number")}>
                                Case Number
                                {sortField === "number" && (sortDirection === "asc" ? <ChevronUp className="inline h-3 w-3 ml-1" /> : <ChevronDown className="inline h-3 w-3 ml-1" />)}
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort("client")}>
                                Client
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort("lawyer")}>
                                Lawyer
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort("stage")}>
                                Stage
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort("progress")}>
                                Progress
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort("risk")}>
                                Risk
                            </th>
                            <th className="px-4 py-3 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100" onClick={() => handleSort("status")}>
                                Status
                            </th>
                            <th className="px-4 py-3 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {paginatedCases.map((caseItem) => (
                            <tr key={caseItem.id} className="hover:bg-gray-50 transition-colors">
                                <td className="px-4 py-3 font-medium text-gray-900">{caseItem.number}</td>
                                <td className="px-4 py-3 text-gray-600">{caseItem.client}</td>
                                <td className="px-4 py-3 text-gray-600">{caseItem.lawyer}</td>
                                <td className="px-4 py-3 text-gray-600">{caseItem.stage}</td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <div className="h-1.5 w-16 rounded-full bg-gray-100 overflow-hidden">
                                            <div
                                                className={`h-full rounded-full ${caseItem.progress >= 80 ? "bg-green-500" : caseItem.progress >= 50 ? "bg-amber-500" : "bg-blue-500"}`}
                                                style={{ width: `${caseItem.progress}%` }}
                                            />
                                        </div>
                                        <span className="text-xs text-gray-500">{caseItem.progress}%</span>
                                    </div>
                                </td>
                                <td className="px-4 py-3">
                                    <Badge tone={getRiskColor(caseItem.risk)}>{caseItem.risk}</Badge>
                                </td>
                                <td className="px-4 py-3">
                                    <Badge tone={caseItem.status === "Active" ? "success" : caseItem.status === "On Hold" ? "warning" : "neutral"}>
                                        {caseItem.status}
                                    </Badge>
                                </td>
                                <td className="px-4 py-3 text-right">
                                    <div className="flex items-center justify-end gap-1">
                                        <Btn variant="ghost" size="sm">
                                            <Eye className="h-3.5 w-3.5" />
                                        </Btn>
                                        <Btn variant="ghost" size="sm">
                                            <FileText className="h-3.5 w-3.5" />
                                        </Btn>
                                        <Btn variant="ghost" size="sm">
                                            <CheckSquare className="h-3.5 w-3.5" />
                                        </Btn>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination */}
            <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
                <p className="text-sm text-gray-500">
                    Showing {(currentPage - 1) * pageSize + 1} to {Math.min(currentPage * pageSize, sortedCases.length)} of {sortedCases.length} cases
                </p>
                <div className="flex items-center gap-1">
                    <Btn
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                        disabled={currentPage === 1}
                    >
                        Previous
                    </Btn>
                    <span className="text-sm text-gray-500 px-2">
                        {currentPage} / {totalPages}
                    </span>
                    <Btn
                        variant="outline"
                        size="sm"
                        onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                        disabled={currentPage === totalPages}
                    >
                        Next
                    </Btn>
                </div>
            </div>
        </div>
    );
}