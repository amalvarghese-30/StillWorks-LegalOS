// src/components/admin/TaskBoard.tsx
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { DragDropContext, Droppable, Draggable } from ""@hello-pangea / dnd"";
import { Avatar, Badge } from "@/components/page";
import type { Task } from "@/lib/adminData";

interface TaskBoardProps {
    tasks: Task[];
}

const COLUMNS = [
    { id: "Assigned", label: "Assigned", color: "bg-gray-100" },
    { id: "Accepted", label: "Accepted", color: "bg-blue-50" },
    { id: "In Progress", label: "In Progress", color: "bg-amber-50" },
    { id: "Waiting Review", label: "Waiting Review", color: "bg-purple-50" },
    { id: "Completed", label: "Completed", color: "bg-green-50" },
    { id: "Rejected", label: "Rejected", color: "bg-red-50" },
];

const priorityColors = {
    Critical: "bg-red-100 text-red-700",
    High: "bg-amber-100 text-amber-700",
    Medium: "bg-blue-100 text-blue-700",
    Low: "bg-gray-100 text-gray-600",
};

export function TaskBoard({ tasks }: TaskBoardProps) {
    const [columns, setColumns] = useState(() => {
        const initial: Record<string, Task[]> = {};
        COLUMNS.forEach((col) => {
            initial[col.id] = tasks.filter((t) => t.status === col.id);
        });
        return initial;
    });

    const onDragEnd = (result: any) => {
        if (!result.destination) return;

        const { source, destination } = result;
        if (source.droppableId === destination.droppableId) {
            const items = Array.from(columns[source.droppableId]);
            const [reordered] = items.splice(source.index, 1);
            items.splice(destination.index, 0, reordered);
            setColumns({ ...columns, [source.droppableId]: items });
        } else {
            const sourceItems = Array.from(columns[source.droppableId]);
            const destItems = Array.from(columns[destination.droppableId]);
            const [moved] = sourceItems.splice(source.index, 1);
            destItems.splice(destination.index, 0, moved);
            setColumns({
                ...columns,
                [source.droppableId]: sourceItems,
                [destination.droppableId]: destItems,
            });
        }
    };

    return (
        <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-semibold text-gray-700">Task Board</h3>
                <span className="text-xs text-gray-500">{tasks.length} tasks</span>
            </div>

            <DragDropContext onDragEnd={onDragEnd}>
                <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                    {COLUMNS.map((col) => (
                        <Droppable key={col.id} droppableId={col.id}>
                            {(provided) => (
                                <div
                                    ref={provided.innerRef}
                                    {...provided.droppableProps}
                                    className={`rounded-lg p-2 min-h-[200px] ${col.color}`}
                                >
                                    <div className="flex items-center justify-between mb-2 px-1">
                                        <span className="text-xs font-semibold text-gray-600">{col.label}</span>
                                        <span className="text-xs text-gray-400">{columns[col.id]?.length || 0}</span>
                                    </div>
                                    <div className="space-y-2">
                                        <AnimatePresence>
                                            {columns[col.id]?.map((task, index) => (
                                                <Draggable key={task.id} draggableId={task.id} index={index}>
                                                    {(provided) => (
                                                        <motion.div
                                                            ref={provided.innerRef}
                                                            {...provided.draggableProps}
                                                            {...provided.dragHandleProps}
                                                            initial={{ opacity: 0, y: 10 }}
                                                            animate={{ opacity: 1, y: 0 }}
                                                            exit={{ opacity: 0, scale: 0.9 }}
                                                            className="bg-white rounded-lg border border-gray-200 p-3 shadow-sm hover:shadow-md transition-shadow"
                                                        >
                                                            <div className="flex items-start justify-between gap-2">
                                                                <div className="flex-1 min-w-0">
                                                                    <p className="text-sm font-medium text-gray-900 truncate">
                                                                        {task.title}
                                                                    </p>
                                                                    <div className="flex items-center gap-2 mt-1">
                                                                        <Avatar name={task.employee} size={18} />
                                                                        <span className="text-xs text-gray-500 truncate">
                                                                            {task.employee}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                                <Badge tone="neutral" className="text-[10px]">
                                                                    {task.priority}
                                                                </Badge>
                                                            </div>

                                                            <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                                                                <span>⏱ {task.timeSpent}</span>
                                                                <span>📅 {task.dueDate}</span>
                                                            </div>

                                                            <div className="mt-2">
                                                                <div className="flex items-center justify-between text-xs">
                                                                    <span className="text-gray-500">Progress</span>
                                                                    <span className="font-medium text-gray-700">{task.progress}%</span>
                                                                </div>
                                                                <div className="mt-1 h-1 w-full rounded-full bg-gray-100 overflow-hidden">
                                                                    <div
                                                                        className={`h-full rounded-full ${task.progress >= 80 ? "bg-green-500" :
                                                                            task.progress >= 50 ? "bg-amber-500" :
                                                                                "bg-blue-500"
                                                                            }`}
                                                                        style={{ width: `${task.progress}%` }}
                                                                    />
                                                                </div>
                                                            </div>

                                                            <p className="mt-1.5 text-xs text-gray-400 truncate">
                                                                Case: {task.case}
                                                            </p>
                                                        </motion.div>
                                                    )}
                                                </Draggable>
                                            ))}
                                        </AnimatePresence>
                                        {provided.placeholder}
                                    </div>
                                </div>
                            )}
                        </Droppable>
                    ))}
                </div>
            </DragDropContext>
        </div>
    );
}