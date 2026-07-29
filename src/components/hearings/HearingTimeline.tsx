// src/components/hearings/HearingTimeline.tsx
import { Clock, Calendar, User, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import type { Hearing } from '@/lib/db/types';

interface HearingTimelineProps {
    hearings: Hearing[];
    onHearingClick?: (hearing: Hearing) => void;
    className?: string;
}

export function HearingTimeline({ hearings, onHearingClick, className = '' }: HearingTimelineProps) {
    const sorted = [...hearings].sort((a, b) =>
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
    );

    return (
        <div className={`space-y-4 ${className}`}>
            {sorted.map((hearing, index) => {
                const isPast = new Date(hearing.scheduledAt) < new Date();
                const isCompleted = hearing.status === 'completed' || hearing.status === 'disposed';

                return (
                    <div key={hearing.id} className="relative pl-6 pb-4 last:pb-0">
                        {/* Timeline line */}
                        {index < sorted.length - 1 && (
                            <div className="absolute left-0 top-3 bottom-0 w-px bg-border" />
                        )}

                        {/* Dot */}
                        <div className={`absolute left-[-4px] top-1 h-3 w-3 rounded-full border-2 ${isCompleted ? 'bg-success border-success' :
                            isPast ? 'bg-muted-foreground border-muted-foreground' :
                                'bg-primary border-primary'
                            }`} />

                        {/* Content */}
                        <div
                            className={`cursor-pointer rounded-lg border border-border bg-surface p-3 transition-colors hover:bg-surface-2 ${isCompleted ? 'opacity-70' : ''
                                }`}
                            onClick={() => onHearingClick?.(hearing)}
                        >
                            <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0 flex-1">
                                    <h4 className="text-[13px] font-semibold">{hearing.title}</h4>
                                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" />
                                            {new Date(hearing.scheduledAt).toLocaleDateString()}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <Clock className="h-3 w-3" />
                                            {new Date(hearing.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <User className="h-3 w-3" />
                                            {hearing.judge || 'Judge TBD'}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <FileText className="h-3 w-3" />
                                            {hearing.court}
                                        </span>
                                    </div>
                                    {hearing.result && (
                                        <div className="mt-1 text-[12px] text-foreground">
                                            Result: {hearing.result}
                                        </div>
                                    )}
                                </div>
                                <div className="flex items-center gap-2">
                                    {isCompleted ? (
                                        <CheckCircle className="h-4 w-4 text-success" />
                                    ) : isPast ? (
                                        <AlertCircle className="h-4 w-4 text-warning" />
                                    ) : null}
                                </div>
                            </div>
                        </div>
                    </div>
                );
            })}
        </div>
    );
}