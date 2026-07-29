// src/routes/calendar.tsx
import { useState, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Plus, Loader2 } from 'lucide-react';
import { Badge, Btn, PageHeader, Tabs } from '@/components/page';
import { useCalendar } from '@/hooks/useCalendar';
import { useRole } from '@/lib/rbac';
import { EventDialog } from '@/components/calendar/EventDialog';
import { CalendarToolbar } from '@/components/calendar/CalendarToolbar';
import { WeekGrid } from '@/components/calendar/WeekGrid';
import { DayGrid } from '@/components/calendar/DayGrid';
import { Skeleton, EmptyState } from '@/components/enterprise';

export default function CalendarView() {
  const { can } = useRole();
  const {
    events,
    visibleEvents,
    loading,
    error,
    view,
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

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Calendar' }]}
        title="Calendar"
        description={`${events.length} events · ${view} view`}
        actions={
          <>
            <div className="flex h-8 items-center rounded-md border border-border bg-surface">
              <button
                onClick={() => navigate('prev')}
                className="flex h-full items-center px-2 text-muted-foreground hover:text-foreground"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={goToToday}
                className="h-full px-2 text-[12px] font-medium hover:bg-accent"
              >
                Today
              </button>
              <button
                onClick={() => navigate('next')}
                className="flex h-full items-center px-2 text-muted-foreground hover:text-foreground"
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            {can('calendar.create') && (
              <Btn
                variant="primary"
                onClick={() => {
                  setSelectedSlot(new Date());
                  setEditingEvent(null);
                  setDialogOpen(true);
                }}
              >
                <Plus className="h-3.5 w-3.5" />
                New event
              </Btn>
            )}
          </>
        }
        tabs={
          <Tabs
            active={view}
            onTabChange={(key) => setView(key as any)}
            items={[
              { key: 'day', label: 'Day', count: events.filter(e => new Date(e.start).toDateString() === new Date().toDateString()).length },
              { key: 'week', label: 'Week' },
              { key: 'month', label: 'Month' },
              { key: 'agenda', label: 'Agenda' },
            ]}
          />
        }
      />

      {/* Calendar Toolbar */}
      <CalendarToolbar
        view={view}
        onViewChange={setView}
        currentDate={currentDate}
        onNavigate={navigate}
        onGoToToday={goToToday}
        onNewEvent={() => {
          setSelectedSlot(new Date());
          setEditingEvent(null);
          setDialogOpen(true);
        }}
      />

      {/* Calendar Body */}
      <div className="min-h-0 flex-1 overflow-hidden p-4">
        {view === 'week' && (
          <WeekGrid
            currentDate={currentDate}
            events={visibleEvents}
            onEventClick={handleEventClick}
            onSlotClick={handleSlotClick}
            onEventDrop={handleEventDrop}
            onEventResize={handleEventResize}
          />
        )}
        {view === 'day' && (
          <DayGrid
            currentDate={currentDate}
            events={visibleEvents}
            onEventClick={handleEventClick}
            onSlotClick={handleSlotClick}
            onEventDrop={handleEventDrop}
            onEventResize={handleEventResize}
          />
        )}
        {view === 'month' && (
          <MonthView
            currentDate={currentDate}
            events={visibleEvents}
            onEventClick={handleEventClick}
            onSlotClick={handleSlotClick}
          />
        )}
        {view === 'agenda' && (
          <AgendaView
            events={visibleEvents}
            onEventClick={handleEventClick}
          />
        )}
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

// Month View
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
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startOffset = firstDay.getDay(); // 0 = Sunday

  const days = [];
  for (let i = 0; i < startOffset; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(new Date(year, month, i));
  }
  const remaining = (7 - (days.length % 7)) % 7;
  for (let i = 0; i < remaining; i++) {
    days.push(null);
  }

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
    <div className="grid grid-cols-7 gap-1 h-full">
      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
        <div key={day} className="text-center text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground py-2">
          {day}
        </div>
      ))}
      {days.map((date, i) => {
        const dayEvents = getEventsForDate(date);
        return (
          <div
            key={i}
            className={`min-h-[80px] rounded-lg border border-border p-1 cursor-pointer hover:bg-surface-2/40 transition-colors ${date && isToday(date) ? 'bg-primary/5 border-primary/30' : 'bg-background'
              }`}
            onClick={() => date && onSlotClick(date)}
          >
            {date && (
              <>
                <div className="text-[11px] font-semibold text-muted-foreground">
                  {date.getDate()}
                </div>
                <div className="mt-0.5 space-y-0.5">
                  {dayEvents.slice(0, 3).map((event) => (
                    <div
                      key={event.id}
                      className="truncate rounded px-1 py-0.5 text-[10px] font-medium cursor-pointer hover:opacity-80"
                      style={{ backgroundColor: event.color || '#2563eb' + '30', color: event.color || '#2563eb' }}
                      onClick={(e) => {
                        e.stopPropagation();
                        onEventClick(event);
                      }}
                    >
                      {event.title}
                    </div>
                  ))}
                  {dayEvents.length > 3 && (
                    <div className="text-[10px] text-muted-foreground text-center">
                      +{dayEvents.length - 3} more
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

// Agenda View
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
        <div className="text-center text-muted-foreground">
          <div className="text-[14px] font-medium">No events in the next 30 days</div>
          <div className="text-[12px]">Create your first event to get started</div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event) => {
        const start = new Date(event.start);
        const end = new Date(event.end);
        return (
          <div
            key={event.id}
            className="flex items-start gap-3 rounded-lg border border-border bg-surface p-3 cursor-pointer hover:border-primary/30 transition-all"
            onClick={() => onEventClick(event)}
          >
            <div className="w-20 shrink-0 text-center">
              <div className="text-[11px] font-semibold uppercase text-muted-foreground">
                {start.toLocaleDateString('en-US', { month: 'short' })}
              </div>
              <div className="text-[18px] font-bold">{start.getDate()}</div>
            </div>
            <div className="w-1 shrink-0 rounded-full" style={{ backgroundColor: event.color || '#2563eb' }} />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-semibold">{event.title}</div>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-[12px] text-muted-foreground">
                <span>
                  {event.allDay ? 'All day' : (
                    <>
                      {start.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      {' - '}
                      {end.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </>
                  )}
                </span>
                {event.location && <span>· {event.location}</span>}
                {event.matterId && <span>· Matter: {event.matterId}</span>}
              </div>
              {event.notes && (
                <p className="mt-1 text-[12.5px] text-muted-foreground line-clamp-2">{event.notes}</p>
              )}
            </div>
            <Badge tone={event.status as any}>{event.status}</Badge>
          </div>
        );
      })}
    </div>
  );
}

// Calendar Skeleton
function CalendarSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border bg-background p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <Skeleton className="h-7 w-48 rounded-md" />
      </div>
      <div className="flex-1 p-4">
        <div className="grid grid-cols-7 gap-1 h-full">
          {Array.from({ length: 35 }).map((_, i) => (
            <Skeleton key={i} className="min-h-[80px] rounded-lg" />
          ))}
        </div>
      </div>
    </div>
  );
}

// Add to imports at top
import { AlertTriangle } from 'lucide-react';
import { pushToast } from '@/components/enterprise';