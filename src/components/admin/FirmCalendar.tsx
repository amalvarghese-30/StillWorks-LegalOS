// src/components/admin/FirmCalendar.tsx
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Badge } from "@/components/page";
import type { Hearing } from "@/lib/adminData";

interface FirmCalendarProps {
    hearings: Hearing[];
}

export function FirmCalendar({ hearings }: FirmCalendarProps) {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [view, setView] = useState<"day" | "week" | "month">("week");

    const month = currentDate.getMonth();
    const year = currentDate.getFullYear();

    const getDaysInMonth = (m: number, y: number) => new Date(y, m + 1, 0).getDate();
    const getFirstDayOfMonth = (m: number, y: number) => new Date(y, m, 1).getDay();

    const daysInMonth = getDaysInMonth(month, year);
    const firstDay = getFirstDayOfMonth(month, year);

    const days: Array<Date | null> = [];
    for (let i = 0; i < firstDay; i++) {
        days.push(null);
    }
    for (let i = 1; i <= daysInMonth; i++) {
        days.push(new Date(year, month, i));
    }

    const getHearingsForDate = (date: Date | null) => {
        if (!date) return [];
        const dateStr = date.toISOString().split("T")[0];
        return hearings.filter((h) => h.date === dateStr);
    };

    const prevMonth = () => setCurrentDate(new Date(year, month - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(year, month + 1, 1));

    const today = new Date();
    const isToday = (date: Date) => date.getDate() === today.getDate() && date.getMonth() === today.getMonth() && date.getFullYear() === today.getFullYear();

    return (
        <div className="rounded-lg border border-gray-200 bg-white p-4">
            <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold text-gray-700">Firm Calendar</h3>
                    <Badge tone="neutral" className="text-[10px]">
                        {hearings.filter((h) => h.status === "Scheduled").length} upcoming
                    </Badge>
                </div>
                <div className="flex items-center gap-1">
                    <button onClick={prevMonth} className="rounded p-1 transition-colors hover:bg-gray-100">
                        <ChevronLeft className="h-4 w-4 text-gray-500" />
                    </button>
                    <span className="min-w-[120px] text-center text-sm font-medium text-gray-700">{new Date(year, month).toLocaleString("default", { month: "long", year: "numeric" })}</span>
                    <button onClick={nextMonth} className="rounded p-1 transition-colors hover:bg-gray-100">
                        <ChevronRight className="h-4 w-4 text-gray-500" />
                    </button>
                </div>
            </div>

            <div className="mb-3 flex gap-1">
                {["Day", "Week", "Month"].map((v) => (
                    <button
                        key={v}
                        onClick={() => setView(v.toLowerCase() as "day" | "week" | "month")}
                        className={`rounded px-3 py-1 text-xs font-medium transition-colors ${view === v.toLowerCase() ? "bg-blue-50 text-blue-600" : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"}`}
                    >
                        {v}
                    </button>
                ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                    <div key={day} className="py-1 text-center text-xs font-medium text-gray-400">
                        {day}
                    </div>
                ))}

                {days.map((date, index) => {
                    const dayHearings = getHearingsForDate(date);
                    const isCurrentDay = date ? isToday(date) : false;

                    return (
                        <div key={index} className={`min-h-[80px] rounded-lg border p-1 ${isCurrentDay ? "border-blue-400 bg-blue-50" : dayHearings.length > 0 ? "border-gray-200 bg-gray-50" : "border-gray-100"} ${!date ? "opacity-30" : ""}`}>
                            {date && (
                                <>
                                    <div className={`text-xs font-medium ${isCurrentDay ? "text-blue-600" : "text-gray-600"}`}>{date.getDate()}</div>
                                    <div className="mt-1 space-y-0.5">
                                        {dayHearings.slice(0, 3).map((hearing) => (
                                            <div key={hearing.id} className="truncate rounded bg-blue-100 px-1 py-0.5 text-[10px] text-blue-700" title={`${hearing.case} - ${hearing.court}`}>
                                                {hearing.time} {hearing.case.slice(0, 15)}...
                                            </div>
                                        ))}
                                        {dayHearings.length > 3 && <div className="text-center text-[9px] text-gray-400">+{dayHearings.length - 3} more</div>}
                                    </div>
                                </>
                            )}
                        </div>
                    );
                })}
            </div>

            <div className="mt-3 flex items-center gap-4 border-t border-gray-100 pt-3 text-xs text-gray-500">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-blue-500" />Hearing</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-green-500" />Meeting</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-amber-500" />Deadline</span>
            </div>
        </div>
    );
}