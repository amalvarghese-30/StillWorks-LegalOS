// src/components/tasks/TaskChecklist.tsx
import { useState } from 'react';
import { Plus, X, GripVertical, CheckCircle2, Circle } from 'lucide-react';
import { Btn, Badge } from '@/components/page';

interface ChecklistItem {
    id: string;
    text: string;
    completed: boolean;
}

interface TaskChecklistProps {
    items: ChecklistItem[];
    onChange: (items: ChecklistItem[]) => void;
    className?: string;
    readOnly?: boolean;
}

export function TaskChecklist({
    items,
    onChange,
    className = '',
    readOnly = false,
}: TaskChecklistProps) {
    const [newItemText, setNewItemText] = useState('');

    const addItem = () => {
        if (!newItemText.trim()) return;
        const newItem: ChecklistItem = {
            id: `item-${Date.now()}`,
            text: newItemText.trim(),
            completed: false,
        };
        onChange([...items, newItem]);
        setNewItemText('');
    };

    const toggleItem = (id: string) => {
        onChange(
            items.map((item) =>
                item.id === id ? { ...item, completed: !item.completed } : item
            )
        );
    };

    const deleteItem = (id: string) => {
        onChange(items.filter((item) => item.id !== id));
    };

    const updateItemText = (id: string, text: string) => {
        onChange(
            items.map((item) =>
                item.id === id ? { ...item, text } : item
            )
        );
    };

    const completedCount = items.filter((i) => i.completed).length;
    const progress = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

    return (
        <div className={className}>
            {/* Progress */}
            {items.length > 0 && (
                <div className="mb-3">
                    <div className="flex items-center justify-between text-[12px] text-muted-foreground">
                        <span>{completedCount} of {items.length} done</span>
                        <span className="font-mono">{progress}%</span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-2">
                        <div
                            className="h-full bg-primary transition-all duration-300"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            )}

            {/* Items */}
            <div className="space-y-1.5">
                {items.map((item) => (
                    <div
                        key={item.id}
                        className="group flex items-center gap-2 rounded-md border border-border bg-surface p-2 hover:border-border-strong transition-colors"
                    >
                        {!readOnly && (
                            <div className="cursor-grab text-muted-foreground">
                                <GripVertical className="h-3.5 w-3.5" />
                            </div>
                        )}
                        <button
                            onClick={() => !readOnly && toggleItem(item.id)}
                            className="flex-shrink-0 text-muted-foreground hover:text-foreground"
                        >
                            {item.completed ? (
                                <CheckCircle2 className="h-4 w-4 text-success" />
                            ) : (
                                <Circle className="h-4 w-4" />
                            )}
                        </button>
                        {readOnly ? (
                            <span className={`flex-1 text-[13px] ${item.completed ? 'text-muted-foreground line-through' : 'text-foreground'}`}>
                                {item.text}
                            </span>
                        ) : (
                            <input
                                type="text"
                                value={item.text}
                                onChange={(e) => updateItemText(item.id, e.target.value)}
                                className={`flex-1 bg-transparent text-[13px] focus:outline-none ${item.completed ? 'text-muted-foreground line-through' : 'text-foreground'
                                    }`}
                            />
                        )}
                        {!readOnly && (
                            <button
                                onClick={() => deleteItem(item.id)}
                                className="shrink-0 rounded p-0.5 text-muted-foreground opacity-0 hover:bg-surface-2 hover:text-foreground group-hover:opacity-100 transition-opacity"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                    </div>
                ))}
            </div>

            {/* Add item */}
            {!readOnly && (
                <div className="mt-2 flex items-center gap-2">
                    <input
                        type="text"
                        value={newItemText}
                        onChange={(e) => setNewItemText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                addItem();
                            }
                        }}
                        placeholder="Add checklist item..."
                        className="flex-1 h-8 rounded-md border border-border bg-background px-3 text-[13px] focus:border-primary focus:outline-none"
                    />
                    <Btn variant="outline" size="sm" onClick={addItem}>
                        <Plus className="h-3.5 w-3.5" />
                    </Btn>
                </div>
            )}
        </div>
    );
}