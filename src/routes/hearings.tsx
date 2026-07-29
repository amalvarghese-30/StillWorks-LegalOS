// src/routes/hearings.tsx
import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  Gavel,
  Plus,
  Search,
  Filter,
  LayoutGrid,
  List,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';
import { Badge, Btn, PageHeader, Panel, Tabs } from '@/components/page';
import { useHearings } from '@/hooks/useHearings';
import { useRole } from '@/lib/rbac';
import { EmptyState, Skeleton, pushToast } from '@/components/enterprise';
import { BottomSheet } from '@/components/mobile-nav';

// Import hearing components - make sure these files exist
// If they don't exist yet, create them or use inline components
import { HearingCard } from '@/components/hearings/HearingCard';
import { HearingDialog } from '@/components/hearings/HearingDialog';

export default function HearingsPage() {
  const { can } = useRole();
  const {
    hearings,
    filteredHearings,
    loading,
    error,
    filter,
    setFilter,
    createHearing,
    updateHearing,
    deleteHearing,
    completeHearing,
    adjournHearing,
    refresh,
  } = useHearings();

  const [view, setView] = useState<'list' | 'calendar'>('list');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingHearing, setEditingHearing] = useState<typeof hearings[0] | null>(null);
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  // Remove unused currentDate state

  // Split hearings into categories
  const today = new Date();
  // Use date string without time for comparison
  const todayDateStr = today.toISOString().split('T')[0];

  const todayHearings = useMemo(() =>
    filteredHearings.filter((h) => h.scheduledAt.startsWith(todayDateStr)),
    [filteredHearings, todayDateStr]
  );

  const upcomingHearings = useMemo(() =>
    filteredHearings.filter((h) => {
      const hDate = new Date(h.scheduledAt);
      return hDate > today && h.status !== 'completed' && h.status !== 'disposed' && h.status !== 'cancelled';
    }),
    [filteredHearings, today]
  );

  const pastHearings = useMemo(() =>
    filteredHearings.filter((h) => {
      const hDate = new Date(h.scheduledAt);
      return hDate < today && h.status !== 'completed' && h.status !== 'disposed' && h.status !== 'cancelled';
    }),
    [filteredHearings, today]
  );

  const completedHearings = useMemo(() =>
    filteredHearings.filter((h) => h.status === 'completed' || h.status === 'disposed'),
    [filteredHearings]
  );

  // Handle hearing creation
  const handleCreate = async (data: any) => {
    try {
      await createHearing(data);
      setDialogOpen(false);
    } catch (err) {
      // Error is already handled in the hook
      console.error('Failed to create hearing:', err);
    }
  };

  // Handle hearing update
  const handleUpdate = async (data: any) => {
    try {
      await updateHearing(data);
      setDialogOpen(false);
      setEditingHearing(null);
    } catch (err) {
      console.error('Failed to update hearing:', err);
    }
  };

  // Handle hearing deletion
  const handleDelete = async (id: string) => {
    try {
      await deleteHearing(id);
      setDialogOpen(false);
      setEditingHearing(null);
    } catch (err) {
      console.error('Failed to delete hearing:', err);
    }
  };

  // Handle status change - now used in the HearingCard
  const handleStatusChange = async (id: string, newStatus: string) => {
    try {
      if (newStatus === 'completed') {
        // Prompt for outcome and result
        const outcome = prompt('Enter outcome (e.g. Settled, Dismissed, etc.):');
        if (outcome === null) return;
        const result = prompt('Enter result (e.g. Adjourned, Disposed, etc.):');
        if (result === null) return;
        await completeHearing(id, outcome, result);
      } else if (newStatus === 'adjourned') {
        const nextDate = prompt('Enter next hearing date (YYYY-MM-DD):');
        if (nextDate === null) return;
        const reason = prompt('Reason for adjournment:');
        await adjournHearing(id, new Date(nextDate).toISOString(), reason || undefined);
      } else {
        await updateHearing({ id, status: newStatus as any });
      }
      pushToast({ tone: 'success', title: 'Status updated', description: `Hearing status changed to ${newStatus}` });
    } catch (err) {
      pushToast({ tone: 'error', title: 'Failed to update status', description: err instanceof Error ? err.message : 'Unknown error' });
    }
  };

  // Render loading state
  if (loading) {
    return <HearingsSkeleton />;
  }

  // Render error state
  if (error) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <EmptyState
          icon={AlertCircle}
          title="Failed to load hearings"
          description={error}
          primary={{ label: 'Try again', onClick: refresh }}
        />
      </div>
    );
  }

  // Render the actual content
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: 'Workspace' }, { label: 'Hearings' }]}
        title="Hearings"
        description={`${hearings.length} hearings · ${todayHearings.length} today · ${upcomingHearings.length} upcoming`}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex h-8 rounded-md border border-border bg-surface p-0.5">
              <button
                onClick={() => setView('list')}
                className={`flex h-full items-center gap-1 rounded px-2 text-[12px] ${view === 'list' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                <List className="h-3.5 w-3.5" />
                List
              </button>
              <button
                onClick={() => setView('calendar')}
                className={`flex h-full items-center gap-1 rounded px-2 text-[12px] ${view === 'calendar' ? 'bg-accent text-foreground' : 'text-muted-foreground hover:text-foreground'
                  }`}
              >
                <CalendarDays className="h-3.5 w-3.5" />
                Calendar
              </button>
            </div>
            <Btn variant="default" onClick={refresh}>
              <RefreshCw className="h-3.5 w-3.5" />
            </Btn>
            {can('hearing.create') && (
              <Btn variant="primary" onClick={() => { setEditingHearing(null); setDialogOpen(true); }}>
                <Plus className="h-3.5 w-3.5" />
                New hearing
              </Btn>
            )}
          </div>
        }
        tabs={
          <Tabs
            active={filter.status || 'all'}
            onTabChange={(key) => setFilter({ ...filter, status: key as any })}
            items={[
              { key: 'all', label: 'All', count: filteredHearings.length },
              { key: 'scheduled', label: 'Scheduled', count: filteredHearings.filter((h) => h.status === 'scheduled').length },
              { key: 'confirmed', label: 'Confirmed', count: filteredHearings.filter((h) => h.status === 'confirmed').length },
              { key: 'in_progress', label: 'In Progress', count: filteredHearings.filter((h) => h.status === 'in_progress').length },
              { key: 'completed', label: 'Completed', count: completedHearings.length },
            ]}
          />
        }
      />

      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2 text-[12.5px]">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input
            placeholder="Search hearings, court, judge..."
            className="w-64 bg-transparent focus:outline-none"
            value={filter.search || ''}
            onChange={(e) => setFilter({ ...filter, search: e.target.value })}
          />
        </div>
        <Btn variant="ghost" size="sm" onClick={() => setFilterSheetOpen(true)}>
          <Filter className="h-3.5 w-3.5" />
          Filters
        </Btn>
        <span className="ml-2 text-[12px] text-muted-foreground">
          {filteredHearings.length} hearing{filteredHearings.length !== 1 ? 's' : ''}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Today's Hearings */}
          {todayHearings.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-[16px] font-semibold">Today</h2>
                <Badge tone="success">{todayHearings.length}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {todayHearings.map((hearing) => (
                  <HearingCard
                    key={hearing.id}
                    hearing={hearing}
                    onStatusChange={handleStatusChange}
                    onClick={() => { setEditingHearing(hearing); setDialogOpen(true); }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Upcoming Hearings */}
          {upcomingHearings.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-[16px] font-semibold">Upcoming</h2>
                <Badge tone="info">{upcomingHearings.length}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {upcomingHearings.map((hearing) => (
                  <HearingCard
                    key={hearing.id}
                    hearing={hearing}
                    onStatusChange={handleStatusChange}
                    onClick={() => { setEditingHearing(hearing); setDialogOpen(true); }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Past Hearings */}
          {pastHearings.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-[16px] font-semibold">Past</h2>
                <Badge tone="warning">{pastHearings.length}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {pastHearings.map((hearing) => (
                  <HearingCard
                    key={hearing.id}
                    hearing={hearing}
                    onStatusChange={handleStatusChange}
                    onClick={() => { setEditingHearing(hearing); setDialogOpen(true); }}
                  />
                ))}
              </div>
            </section>
          )}

          {/* Completed Hearings */}
          {completedHearings.length > 0 && (
            <section>
              <div className="mb-3 flex items-center gap-2">
                <h2 className="text-[16px] font-semibold">Completed</h2>
                <Badge tone="neutral">{completedHearings.length}</Badge>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {completedHearings.map((hearing) => (
                  <HearingCard
                    key={hearing.id}
                    hearing={hearing}
                    onStatusChange={handleStatusChange}
                    onClick={() => { setEditingHearing(hearing); setDialogOpen(true); }}
                  />
                ))}
              </div>
            </section>
          )}

          {filteredHearings.length === 0 && (
            <EmptyState
              icon={Gavel}
              title="No hearings found"
              description={filter.search ? "Try adjusting your search" : "Create your first hearing"}
              primary={can('hearing.create') ? {
                label: 'Create hearing',
                onClick: () => { setEditingHearing(null); setDialogOpen(true); }
              } : undefined}
            />
          )}
        </div>
      </div>

      {/* Hearing Dialog */}
      <HearingDialog
        open={dialogOpen}
        onClose={() => {
          setDialogOpen(false);
          setEditingHearing(null);
        }}
        hearing={editingHearing}
        onSave={handleCreate}
        onUpdate={handleUpdate}
        onDelete={can('hearing.delete') ? handleDelete : undefined}
      />

      {/* Filter Sheet */}
      <BottomSheet
        title="Filter hearings"
        onClose={() => setFilterSheetOpen(false)}
        open={filterSheetOpen}
      >
        <div className="space-y-4 p-4">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
              Status
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['all', 'scheduled', 'confirmed', 'adjourned', 'in_progress', 'completed', 'judgment_reserved', 'disposed', 'cancelled'].map((v) => (
                <button
                  key={v}
                  onClick={() => setFilter({ ...filter, status: v as any })}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium ${filter.status === v || (v === 'all' && !filter.status)
                    ? 'border-primary bg-primary/10 text-primary'
                    : 'border-border bg-surface text-muted-foreground'
                    }`}
                >
                  {v === 'all' ? 'All' : v.replace('_', ' ').toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => { setFilter({ status: 'all', search: '' }); setFilterSheetOpen(false); }}
              className="h-11 flex-1 rounded-lg border border-border bg-surface text-[13px] font-semibold"
            >
              Reset all
            </button>
            <button
              onClick={() => setFilterSheetOpen(false)}
              className="h-11 flex-1 rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground"
            >
              Apply
            </button>
          </div>
        </div>
      </BottomSheet>
    </div>
  );
}

// Skeleton component
function HearingsSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border bg-background p-4">
        <div className="h-8 w-48 animate-pulse rounded bg-surface-2" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-surface-2" />
      </div>
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <div className="h-7 w-72 animate-pulse rounded-md bg-surface-2" />
      </div>
      <div className="flex-1 p-4">
        <div className="max-w-6xl mx-auto space-y-6">
          {[1, 2, 3].map((i) => (
            <div key={i}>
              <div className="mb-3 flex items-center gap-2">
                <div className="h-6 w-24 animate-pulse rounded bg-surface-2" />
                <div className="h-5 w-8 animate-pulse rounded bg-surface-2" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {[1, 2].map((j) => (
                  <div key={j} className="h-40 w-full animate-pulse rounded-lg bg-surface-2" />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}