// src/routes/calendar.tsx
import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Loader2, Calendar as CalendarIcon, List, LayoutGrid, Sun } from 'lucide-react';
import { Badge, Btn, PageHeader, Tabs } from '@/components/page';
import { useCalendar } from '@/hooks/useCalendar';
import { useRole } from '@/lib/rbac';
import { EventDialog } from '@/components/calendar/EventDialog';
import { WeekGrid } from '@/components/calendar/WeekGrid';
import { DayGrid } from '@/components/calendar/DayGrid';
import { Skeleton, EmptyState } from '@/components/enterprise';
import { pushToast } from '@/components/enterprise';
import { AlertTriangle, Clock, MapPin, Briefcase } from 'lucide-react';

type CalendarViewType = 'day' | 'week' | 'month' | 'agenda';

export default function CalendarView() {
  const { can } = useRole();
  const {
    events,
    visibleEvents,
    loading,
    error,
    view: currentView,
    setView,
    currentDate,
    setCurrentDate,
    selectedEvent,
    setSelectedEvent,
    createEvent,
    updateEvent,
    deleteEvent,
    moveEvent,
    resizeEvent,
    navigate,
    goToToday,
    refresh,
  } = useCalendar();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<typeof selectedEvent>(null);
  const [selectedSlot, setSelectedSlot] = useState<Date | null>(null);

  // Get week days for display
  const weekDays = useMemo(() => {
    const start = new Date(currentDate);
    const day = start.getDay();
    const diff = start.getDate() - day + (day === 0 ? -6 : 1);
    start.setDate(diff);
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(start);
      date.setDate(date.getDate() + i);
      return date;
    });
  }, [currentDate]);

  // Handle event creation
  const handleCreateEvent = async (data: any) => {
    await createEvent(data);
    setDialogOpen(false);
    setEditingEvent(null);
  };

  // Handle event update
  const handleUpdateEvent = async (data: any) => {
    await updateEvent(data);
    setDialogOpen(false);
    setEditingEvent(null);
  };

  // Handle event deletion
  const handleDeleteEvent = async (id: string) => {
    await deleteEvent(id);
    setDialogOpen(false);
    setEditingEvent(null);
  };

  // Handle slot click
  const handleSlotClick = (date: Date) => {
    if (!can('calendar.create')) {
      pushToast({ tone: 'warning', title: 'Permission denied', description: 'You don\'t have permission to create events' });
      return;
    }
    setSelectedSlot(date);
    setEditingEvent(null);
    setDialogOpen(true);
  };

  // Handle event click
  const handleEventClick = (event: any) => {
    setSelectedEvent(event);
    setEditingEvent(event);
    setDialogOpen(true);
  };

  // Handle event drop
  const handleEventDrop = async (eventId: string, newStart: Date) => {
    const event = events.find((e) => e.id === eventId);
    if (!event) return;
    const duration = new Date(event.end).getTime() - new Date(event.start).getTime();
    const newEnd = new Date(newStart.getTime() + duration);
    await moveEvent(eventId, newStart, newEnd);
  };

  // Handle event resize
  const handleEventResize = async (eventId: string, newEnd: Date) => {
    await resizeEvent(eventId, newEnd);
  };

  const views: { key: CalendarViewType; label: string; icon: any }[] = [
    { key: 'day', label: 'Day', icon: Sun },
    { key: 'week', label: 'Week', icon: LayoutGrid },
    { key: 'month', label: 'Month', icon: CalendarIcon },
    { key: 'agenda', label: 'Agenda', icon: List },
  ];

  // Render loading state
  if (loading) {
    return <CalendarSkeleton />;
  }

  // Render error state
  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <EmptyState
          icon={AlertTriangle}
          title="Failed to load calendar"
          description={error}
          primary={{ label: 'Try again', onClick: refresh }}
        />
      </div>
    );
  }

  // Get date range display
  const getDateRange = () => {
    switch (currentView) {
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
      case 'agenda':
        const end = new Date(currentDate);
        end.setDate(end.getDate() + 30);
        return `${currentDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${end.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
      default:
        return '';
    }
  };

  return (
    <div className="flex h-full flex-col bg-[#F8FAFC]">
      <PageHeader
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Calendar' }]}
        title="Calendar"
        description={`${visibleEvents.length} events · ${currentView} view`}
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex rounded-md border border-border bg-surface p-0.5">
              {views.map((v) => (
                <button
                  key={v.key}
                  onClick={() => setView(v.key)}
                  className={`flex items-center gap-1 px-3 py-1.5 text-[12px] font-medium rounded transition-colors ${currentView === v.key
                    ? 'bg-primary text-primary-foreground'
                    : 'text-muted-foreground hover:text-foreground'
                    }`}
                >
                  <v.icon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">{v.label}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <Btn variant="ghost" size="sm" onClick={() => navigate('prev')}>
                <ChevronLeft className="h-4 w-4" />
              </Btn>
              <Btn variant="outline" size="sm" onClick={goToToday}>
                Today
              </Btn>
              <Btn variant="ghost" size="sm" onClick={() => navigate('next')}>
                <ChevronRight className="h-4 w-4" />
              </Btn>
            </div>
            <span className="text-[14px] font-semibold min-w-[180px] text-center">
              {getDateRange()}
            </span>
            {can('calendar.create') && (
              <Btn
                variant="primary"
                size="sm"
                onClick={() => {
                  setSelectedSlot(new Date());
                  setEditingEvent(null);
                  setDialogOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                New Event
              </Btn>
            )}
          </div>
        }
      />

      {/* Calendar Grid */}
      <div className="min-h-0 flex-1 overflow-hidden p-6">
        <div className="h-full rounded-xl border border-border bg-white shadow-sm overflow-hidden">
          {currentView === 'week' && (
            <WeekGrid
              currentDate={currentDate}
              events={visibleEvents}
              onEventClick={handleEventClick}
              onSlotClick={handleSlotClick}
              onEventDrop={handleEventDrop}
              onEventResize={handleEventResize}
            />
          )}
          {currentView === 'day' && (
            <DayGrid
              currentDate={currentDate}
              events={visibleEvents}
              onEventClick={handleEventClick}
              onSlotClick={handleSlotClick}
              onEventDrop={handleEventDrop}
              onEventResize={handleEventResize}
            />
          )}
          {currentView === 'month' && (
            <MonthView
              currentDate={currentDate}
              events={visibleEvents}
              onEventClick={handleEventClick}
              onSlotClick={handleSlotClick}
            />
          )}
          {currentView === 'agenda' && (
            <AgendaView
              events={visibleEvents}
              onEventClick={handleEventClick}
            />
          )}
        </div>
      </div>

      {/* Event Dialog */}
      <EventDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingEvent(null);
          setSelectedSlot(null);
        }}
        event={editingEvent}
        initialDate={selectedSlot || undefined}
        onSave={handleCreateEvent}
        onUpdate={handleUpdateEvent}
        onDelete={can('calendar.delete') ? handleDeleteEvent : undefined}
      />
    </div>
  );
}

// Month View Component
function MonthView({
  currentDate,
  events,
  onEventClick,
  onSlotClick,
}: {
  currentDate: Date;
  events: any[];
  onEventClick: (event: any) => void;
  onSlotClick: (date: Date) => void;
}) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const startOffset = firstDay.getDay();

  const days = [];
  for (let i = 0; i < startOffset; i++) days.push(null);
  for (let i = 1; i <= daysInMonth; i++) days.push(new Date(year, month, i));
  while (days.length % 7 !== 0) days.push(null);

  const getEventsForDate = (date: Date | null) => {
    if (!date) return [];
    return events.filter((e) => {
      const d = new Date(e.start);
      return d.getFullYear() === date.getFullYear() &&
        d.getMonth() === date.getMonth() &&
        d.getDate() === date.getDate();
    });
  };

  const isToday = (date: Date | null) => {
    if (!date) return false;
    const now = new Date();
    return date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth() &&
      date.getDate() === now.getDate();
  };

  return (
    <div className="grid grid-cols-7 gap-px bg-border h-full">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
        <div key={day} className="bg-surface-2/40 py-2 text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
          {day}
        </div>
      ))}
      {days.map((date, i) => {
        const dayEvents = getEventsForDate(date);
        const isCurrentDay = date && isToday(date);
        return (
          <div
            key={i}
            className={`min-h-[100px] bg-white p-1.5 cursor-pointer hover:bg-surface-2/40 transition-colors ${isCurrentDay ? 'bg-primary/5' : ''
              } ${!date ? 'opacity-30' : ''}`}
            onClick={() => date && onSlotClick(date)}
          >
            {date && (
              <>
                <div className={`text-[13px] font-semibold ${isCurrentDay ? 'text-primary' : 'text-foreground'}`}>
                  {date.getDate()}
                </div>
                <div className="mt-1 space-y-0.5">
                  {dayEvents.slice(0, 4).map((event) => (
                    <div
                      key={event.id}
                      className="truncate rounded px-1.5 py-0.5 text-[11px] font-medium cursor-pointer hover:opacity-80"
                      style={{
                        backgroundColor: (event.color || '#2563eb') + '25',
                        color: event.color || '#2563eb',
                        borderLeft: `3px solid ${event.color || '#2563eb'}`
                      }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event);
                      }}
                    >
                      {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 4 && (
                    <div className="text-[10px] text-muted-foreground text-center">
                      +{dayEvents.length - 4} more
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

// Agenda View Component
function AgendaView({
  events,
  onEventClick,
}: {
  events: any[];
  onEventClick: (event: any) => void;
}) {
  if (events.length === 0) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="text-center">
          <CalendarIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
          <div className="text-[15px] font-medium text-muted-foreground">No events in the next 30 days</div>
          <div className="text-[13px] text-muted-foreground">Create your first event to get started</div>
        </div>
      </div>
    );
  }

  return (
    <div className="divide-y divide-border">
      {events.map((event) => {
        const start = new Date(event.start);
        const end = new Date(event.end);
        return (
          <div
            key={event.id}
            className="flex items-start gap-4 p-4 hover:bg-surface-2/40 cursor-pointer transition-colors"
            onClick={() => onEventClick(event)}
          >
            <div className="w-20 shrink-0 text-center">
              <div className="text-[11px] font-semibold uppercase text-muted-foreground">
                {start.toLocaleDateString('en-US', { month: 'short' })}
              </div>
              <div className="text-[20px] font-bold">{start.getDate()}</div>
            </div>
            <div className="w-1 shrink-0 rounded-full" style={{ backgroundColor: event.color || '#2563eb' }} />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-[15px] font-semibold">{event.title}</span>
                <Badge tone={event.status as any}>{event.status}</Badge>
              </div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-[13px] text-muted-foreground">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {event.allDay ? 'All day' : (
                    <>
                      {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {' - '}
                      {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </>
                  )}
                </span>
                {event.location && (
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" />
                    {event.location}
                  </span>
                )}
                {event.matterId && (
                  <span className="flex items-center gap-1">
                    <Briefcase className="h-3.5 w-3.5" />
                    Matter: {event.matterId}
                  </span>
                )}
              </div>
              {event.notes && (
                <p className="mt-1 text-[13px] text-muted-foreground line-clamp-2">{event.notes}</p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Calendar Skeleton
function CalendarSkeleton() {
  return (
    <div className="flex h-full flex-col bg-[#F8FAFC]">
      <div className="border-b border-border bg-background p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <div className="flex-1 p-6">
        <div className="h-full rounded-xl border border-border bg-white">
          <div className="grid grid-cols-7 gap-px bg-border h-full p-4">
            {Array.from({ length: 35 }).map((_, i) => (
              <Skeleton key={i} className="min-h-[100px] rounded" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

