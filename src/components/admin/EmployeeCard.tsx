// src/components/admin/EmployeeCard.tsx
import { Avatar, Badge } from "@/components/page";
import type { Employee } from "@/lib/adminData";

const statusColors = {
    online: "bg-green-500",
    offline: "bg-gray-400",
    in_court: "bg-purple-500",
    busy: "bg-amber-500",
    idle: "bg-blue-400",
};

const statusLabels = {
    online: "Online",
    offline: "Offline",
    in_court: "In Court",
    busy: "Busy",
    idle: "Idle",
};

interface EmployeeCardProps {
    employee: Employee;
    onClick?: () => void;
}

export function EmployeeCard({ employee, onClick }: EmployeeCardProps) {
    const progressColor = employee.taskProgress >= 80 ? "bg-green-500" : employee.taskProgress >= 50 ? "bg-amber-500" : "bg-red-500";

    return (
        <div onClick={onClick} className="cursor-pointer rounded-lg border border-gray-200 bg-white p-4 transition-all hover:shadow-md">
            <div className="flex items-start gap-3">
                <div className="relative">
                    <Avatar name={employee.name} size={48} />
                    <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-white ${statusColors[employee.status]}`} />
                </div>
                <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                        <p className="truncate font-medium text-gray-900">{employee.name}</p>
                        <Badge tone="neutral" className="text-[10px]">
                            {employee.role}
                        </Badge>
                    </div>
                    <p className="text-xs text-gray-500">{employee.department}</p>
                    <p className="mt-0.5 text-xs text-gray-400">
                        Status: <span className={`font-medium ${statusColors[employee.status] === "bg-green-500" ? "text-green-600" : statusColors[employee.status] === "bg-amber-500" ? "text-amber-600" : "text-gray-500"}`}>{statusLabels[employee.status]}</span>
                    </p>
                </div>
            </div>

            <div className="mt-3 space-y-2">
                <div>
                    <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Task Progress</span>
                        <span className="font-medium text-gray-700">{employee.taskProgress}%</span>
                    </div>
                    <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                        <div className={`h-full rounded-full ${progressColor} transition-all duration-500`} style={{ width: `${employee.taskProgress}%` }} />
                    </div>
                </div>

                <div className="grid grid-cols-3 gap-2 border-t border-gray-100 pt-2">
                    <div className="text-center">
                        <p className="text-sm font-semibold text-gray-900">{employee.assignedTasks}</p>
                        <p className="text-[10px] text-gray-500">Assigned</p>
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-semibold text-green-600">{employee.completedTasks}</p>
                        <p className="text-[10px] text-gray-500">Completed</p>
                    </div>
                    <div className="text-center">
                        <p className="text-sm font-semibold text-amber-600">{employee.overdueTasks}</p>
                        <p className="text-[10px] text-gray-500">Overdue</p>
                    </div>
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-2 text-xs">
                    <div className="flex items-center gap-3">
                        <span className="text-gray-500">Efficiency</span>
                        <span className="font-medium text-gray-700">{employee.efficiency}%</span>
                    </div>
                    <div className="flex items-center gap-3">
                        <span className="text-gray-500">Productivity</span>
                        <span className="font-medium text-gray-700">{employee.productivity}%</span>
                    </div>
                </div>

                <p className="text-right text-[10px] text-gray-400">Last active: {employee.lastActive}</p>
            </div>
        </div>
    );
}