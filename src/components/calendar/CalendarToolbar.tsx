// src/components/calendar/CalendarToolbar.tsx
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, LayoutGrid, List, Sun, Clock } from 'lucide-react';
import { Btn } from '@/components/page';
import type { CalendarView } from '@/hooks/useCalendar';

interface CalendarToolbarProps {
    view: CalendarView;
    onViewChange: (view: CalendarView) => void;
    currentDate: Date;
    onNavigate: (direction: 'prev' | 'next') => void;
    onGoToToday: () => void;
    onNewEvent: () => void;
    className?: string;
}

const VIEWS: Array<{ key: CalendarView; label: string; icon: typeof LayoutGrid }> = [
    { key: 'day', label: 'Day', icon: Sun },
    { key: 'week', label: 'Week', icon: LayoutGrid },
    { key: 'month', label: 'Month', icon: CalendarIcon },
    { key: 'agenda', label: 'Agenda', icon: List },
];

export function CalendarToolbar({
    view,
    onViewChange,
    currentDate,
    onNavigate,
    onGoToToday,
    onNewEvent,
    className = '',
}: CalendarToolbarProps) {
    const dateRange = () => {
        switch (view) {
            case 'day':
                return currentDate.toLocaleDateString('en-US', {
                    weekday: 'long',
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                });
            case 'week': {
                const start = new Date(currentDate);
                const day = start.getDay();
                const diff = start.getDate() - day + (day === 0 ? -6 : 1);
                start.setDate(diff);
                const end = new Date(start);
                end.setDate(end.getDate() + 6);
                return `${start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
            }
            case 'month':
                return currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
            case 'agenda': {
                const end = new Date(currentDate);
                end.setDate(end.getDate() + 30);
                return `${currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
            }
            default:
                return '';
        }
    };

    return (
        <div className={`flex flex-wrap items-center justify-between gap-2 border-b border-border bg-surface/40 px-4 py-3 ${className}`}>
            <div className="flex items-center gap-2">
                <Btn variant="outline" size="sm" onClick={() => onNavigate('prev')}>
                    <ChevronLeft className="h-4 w-4" />
                </Btn>
                <Btn variant="outline" size="sm" onClick={() => onNavigate('next')}>
                    <ChevronRight className="h-4 w-4" />
                </Btn>
                <Btn variant="default" size="sm" onClick={onGoToToday}>
                    <Clock className="h-3.5 w-3.5" />
                    Today
                </Btn>
                <span className="ml-2 text-[14px] font-semibold">{dateRange()}</span>
            </div>

            <div className="flex items-center gap-2">
                <div className="flex rounded-md border border-border bg-surface p-0.5">
                    {VIEWS.map((v) => {
                        const isActive = v.key === view;
                        return (
                            <button
                                key={v.key}
                                onClick={() => onViewChange(v.key)}
                                className={`flex items-center gap-1 rounded px-2.5 py-1 text-[12px] font-medium transition-colors ${isActive
                                    ? 'bg-primary text-primary-foreground'
                                    : 'text-muted-foreground hover:text-foreground'
                                    }`}
                            >
                                <v.icon className="h-3.5 w-3.5" />
                                <span className="hidden sm:inline">{v.label}</span>
                            </button>
                        );
                    })}
                </div>

                <Btn variant="primary" size="sm" onClick={onNewEvent}>
                    + New event
                </Btn>
            </div>
        </div>
    );
}