// src/routes/clients.tsx
import { Link } from "react-router-dom";
import { Building2, ChevronRight, Download, Filter, Plus, Search, User, AlertCircle, Archive, RefreshCw } from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { Avatar, Badge, Btn, PageHeader, Tabs, Panel } from "@/components/page";
import { useClients } from "@/lib/clients";
import { useAuth } from "@/lib/auth";
import { Skeleton, EmptyState, ConfirmDialog, pushToast } from "@/components/enterprise";
import { BottomSheet } from "@/components/mobile-nav";

export default function Clients() {
  const { user } = useAuth();
  const {
    clients,
    loading,
    error,
    search,
    setSearch,
    filters,
    setFilters,
    archiveClient,
    deleteClient,
    refresh,
  } = useClients();

  const [selectedTab, setSelectedTab] = useState("all");
  const [showFilterSheet, setShowFilterSheet] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{
    open: boolean;
    title: string;
    description: string;
    action: () => Promise<void>;
  } | null>(null);

  // Calculate counts for tabs
  const counts = useMemo(() => {
    const all = clients.length;
    const active = clients.filter(c => c.status === "active").length;
    const corporate = clients.filter(c => c.type === "corporate").length;
    const individual = clients.filter(c => c.type === "individual").length;
    const archived = clients.filter(c => c.status === "archived").length;
    return { all, active, corporate, individual, archived };
  }, [clients]);

  // Filter clients based on selected tab
  const filteredClients = useMemo(() => {
    if (selectedTab === "active") {
      return clients.filter(c => c.status === "active");
    }
    if (selectedTab === "corporate") {
      return clients.filter(c => c.type === "corporate");
    }
    if (selectedTab === "individual") {
      return clients.filter(c => c.type === "individual");
    }
    if (selectedTab === "archived") {
      return clients.filter(c => c.status === "archived");
    }
    return clients;
  }, [clients, selectedTab]);

  const handleArchive = async (id: string) => {
    setConfirmDialog({
      open: true,
      title: "Archive client",
      description: "This client will be archived and hidden from active views. You can restore it later.",
      action: async () => {
        await archiveClient(id);
        pushToast({ tone: "success", title: "Client archived" });
        setConfirmDialog(null);
      },
    });
  };

  const handleDelete = async (id: string) => {
    setConfirmDialog({
      open: true,
      title: "Delete client",
      description: "This action cannot be undone. All related matters and documents will also be deleted.",
      action: async () => {
        await deleteClient(id);
        pushToast({ tone: "success", title: "Client deleted" });
        setConfirmDialog(null);
      },
    });
  };

  if (loading && !clients.length) {
    return <ClientsSkeleton />;
  }

  if (error && !clients.length) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8">
        <div className="text-center max-w-md">
          <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Failed to load clients</h3>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Btn variant="primary" onClick={refresh}>Try again</Btn>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Practice" }, { label: "Clients" }]}
        title="Clients"
        description={`${counts.active} active clients · ${counts.corporate} corporate · ${counts.individual} individual · ${counts.archived} archived`}
        actions={
          <>
            <Btn variant="default" onClick={() => refresh()} title="Refresh">
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            </Btn>
            <Btn variant="default"><Download className="h-3.5 w-3.5" />Export</Btn>
            <Link to="/clients/new">
              <Btn variant="primary"><Plus className="h-3.5 w-3.5" />New client</Btn>
            </Link>
          </>
        }
        tabs={
          <Tabs
            active={selectedTab}
            onTabChange={setSelectedTab}
            items={[
              { key: "all", label: "All", count: counts.all },
              { key: "active", label: "Active", count: counts.active },
              { key: "corporate", label: "Corporate", count: counts.corporate },
              { key: "individual", label: "Individual", count: counts.individual },
              { key: "archived", label: "Archived", count: counts.archived },
            ]}
          />
        }
      />

      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2 text-[12.5px] text-muted-foreground focus-within:border-primary">
          <Search className="h-3.5 w-3.5" />
          <input
            placeholder="Search clients by name, email, phone…"
            className="w-72 bg-transparent text-foreground placeholder:text-muted-foreground focus:outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Btn variant="ghost" size="sm" onClick={() => setShowFilterSheet(true)}>
          <Filter className="h-3.5 w-3.5" />Filters
        </Btn>
        <span className="ml-2 text-[12px] text-muted-foreground">
          {filteredClients.length} client{filteredClients.length !== 1 ? "s" : ""}
        </span>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        {filteredClients.length === 0 ? (
          <EmptyState
            icon={Building2}
            title="No clients found"
            description={search || Object.keys(filters).length > 0
              ? "Try adjusting your search or filters"
              : "Start by adding your first client"
            }
            primary={search || Object.keys(filters).length > 0
              ? { label: "Clear filters", onClick: () => { setSearch(""); setFilters({}); } }
              : { label: "Add client", onClick: () => window.location.href = "/clients/new" }
            }
          />
        ) : (
          <table className="w-full border-separate border-spacing-0 text-[13px]">
            <thead className="sticky top-0 z-10 bg-surface-2 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
              <tr>
                <th className="border-b border-border px-3 py-2 text-left font-semibold w-8">
                  <input type="checkbox" className="accent-primary" />
                </th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Client</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Type</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Industry</th>
                <th className="border-b border-border px-3 py-2 text-right font-semibold">Matters</th>
                <th className="border-b border-border px-3 py-2 text-right font-semibold">WIP</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Since</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Owner</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Risk</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Status</th>
                <th className="border-b border-border px-3 py-2 text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredClients.map((client) => (
                <tr key={client.id} className="hover:bg-surface group">
                  <td className="border-b border-border/60 px-3 py-2">
                    <input type="checkbox" className="accent-primary" />
                  </td>
                  <td className="border-b border-border/60 px-3 py-2">
                    <div className="flex flex-col">
                      <span className="font-medium">{client.name}</span>
                      <span className="font-mono text-[11px] text-muted-foreground">{client.id}</span>
                    </div>
                  </td>
                  <td className="border-b border-border/60 px-3 py-2">
                    <span className="capitalize">{client.type}</span>
                  </td>
                  <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">
                    {client.industry === "—" ? "N/A" : client.industry}
                  </td>
                  <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums">
                    {client.matters}
                  </td>
                  <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums">
                    {client.wip}
                  </td>
                  <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">
                    {client.relSince}
                  </td>
                  <td className="border-b border-border/60 px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      <Avatar name={client.owner} size={18} />
                      <span className="text-muted-foreground">{client.owner}</span>
                    </div>
                  </td>
                  <td className="border-b border-border/60 px-3 py-2">
                    <Badge tone={client.risk === "Low" ? "success" : client.risk === "Med" ? "warning" : "danger"}>
                      {client.risk}
                    </Badge>
                  </td>
                  <td className="border-b border-border/60 px-3 py-2">
                    <Badge tone={client.status === "active" ? "success" : client.status === "archived" ? "neutral" : "warning"}>
                      {client.status}
                    </Badge>
                  </td>
                  <td className="border-b border-border/60 px-3 py-2 text-right">
                    <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                      <Link to={`/clients/${client.id}`}>
                        <Btn variant="ghost" size="sm">View</Btn>
                      </Link>
                      {client.status !== "archived" ? (
                        <Btn variant="ghost" size="sm" onClick={() => handleArchive(client.id)}>
                          <Archive className="h-3.5 w-3.5" />
                        </Btn>
                      ) : null}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Filter Sheet */}
      <BottomSheet title="Filter clients" onClose={() => setShowFilterSheet(false)} open={showFilterSheet}>
        <div className="space-y-4 p-4">
          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
              Type
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["all", "individual", "corporate", "government", "trust", "society"].map((v) => (
                <button
                  key={v}
                  onClick={() => setFilters({ type: v === "all" ? undefined : v as any })}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium ${(filters.type === v || (v === "all" && !filters.type))
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-surface text-muted-foreground"
                    }`}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
              Status
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["all", "active", "inactive", "prospect", "former", "blocked"].map((v) => (
                <button
                  key={v}
                  onClick={() => setFilters({ status: v === "all" ? undefined : v as any })}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium ${(filters.status === v || (v === "all" && !filters.status))
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-surface text-muted-foreground"
                    }`}
                >
                  {v.charAt(0).toUpperCase() + v.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
              Risk
            </div>
            <div className="flex flex-wrap gap-1.5">
              {["all", "Low", "Med", "High"].map((v) => (
                <button
                  key={v}
                  onClick={() => setFilters({ risk: v === "all" ? undefined : v as any })}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium ${(filters.risk === v || (v === "all" && !filters.risk))
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-surface text-muted-foreground"
                    }`}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={() => { setFilters({}); setSearch(""); setShowFilterSheet(false); }}
              className="h-11 flex-1 rounded-lg border border-border bg-surface text-[13px] font-semibold"
            >
              Reset all
            </button>
            <button
              onClick={() => setShowFilterSheet(false)}
              className="h-11 flex-1 rounded-lg bg-primary text-[13px] font-semibold text-primary-foreground"
            >
              Apply filters
            </button>
          </div>
        </div>
      </BottomSheet>

      {/* Confirm Dialog */}
      {confirmDialog && (
        <ConfirmDialog
          open={confirmDialog.open}
          onClose={() => setConfirmDialog(null)}
          onConfirm={confirmDialog.action}
          title={confirmDialog.title}
          description={confirmDialog.description}
          confirmLabel="Confirm"
        />
      )}
    </div>
  );
}

function ClientsSkeleton() {
  return (
    <div className="flex h-full flex-col">
      <div className="border-b border-border bg-background p-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="mt-2 h-4 w-64" />
      </div>
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <Skeleton className="h-7 w-72 rounded-md" />
      </div>
      <div className="flex-1 overflow-auto p-4">
        <div className="space-y-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Skeleton key={i} className="h-12 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}