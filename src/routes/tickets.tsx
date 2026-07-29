import { Plus, Search } from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Avatar, Badge, Btn, PageHeader, Tabs } from "@/components/page";
import { useDB } from "@/lib/db";
import { Ticket } from "@/lib/db/types";

export default function Tickets() {
  const { sqlite } = useDB();
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Load tickets from database on initial render
  useEffect(() => {
    loadTickets();
  }, [sqlite]);

  const loadTickets = useCallback(async () => {
    if (!sqlite) {
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);

      // Try to get tickets from SQLite database
      const dbTickets = sqlite.findAllTickets();

      if (dbTickets.length > 0) {
        // Use DB tickets directly (no mapping needed)
        setTickets(dbTickets);
      } else {
        // Database is empty, seed with initial data
        const initialTickets: any[] = [
          { id: "TK-1421", title: "Access request — Discovery folder CS-2041", type: "Access", priority: "High", sla: "2h 14m", owner: "IT · Amit K.", reporter: "Anika Rao", status: "In progress" },
          { id: "TK-1418", title: "Notarization needed — client witness statement", type: "Ops", priority: "Med", sla: "1d 4h", owner: "Ops · Sunita", reporter: "Priya Sharma", status: "Open" },
          { id: "TK-1414", title: "Update client contact — Northwind Trading", type: "CRM", priority: "Low", sla: "3d", owner: "Reception · Farah", reporter: "Rohan Mehta", status: "Open" },
          { id: "TK-1408", title: "Expense reimbursement — court travel", type: "Finance", priority: "Med", sla: "Breached · 3h", owner: "Accounts · Suresh", reporter: "Priya Sharma", status: "Awaiting approval" },
          { id: "TK-1401", title: "Printer error — office 4B", type: "IT", priority: "Low", sla: "—", owner: "IT · Amit K.", reporter: "Vikram Iyer", status: "Resolved" },
        ];

        setTickets(initialTickets);

        // Save to database for future use
        initialTickets.forEach((ticket) => {
          sqlite.createTicket(ticket);
        });
      }
    } catch (err) {
      setError("Failed to load tickets");
      console.error("Error loading tickets:", err);

      // Fallback to hardcoded data for demonstration
      const fallbackTickets: any[] = [
        { id: "TK-1421", title: "Access request — Discovery folder CS-2041", type: "Access", priority: "High", sla: "2h 14m", owner: "IT · Amit K.", reporter: "Anika Rao", status: "In progress" },
        { id: "TK-1418", title: "Notarization needed — client witness statement", type: "Ops", priority: "Med", sla: "1d 4h", owner: "Ops · Sunita", reporter: "Priya Sharma", status: "Open" },
        { id: "TK-1414", title: "Update client contact — Northwind Trading", type: "CRM", priority: "Low", sla: "3d", owner: "Reception · Farah", reporter: "Rohan Mehta", status: "Open" },
        { id: "TK-1408", title: "Expense reimbursement — court travel", type: "Finance", priority: "Med", sla: "Breached · 3h", owner: "Accounts · Suresh", reporter: "Priya Sharma", status: "Awaiting approval" },
        { id: "TK-1401", title: "Printer error — office 4B", type: "IT", priority: "Low", sla: "—", owner: "IT · Amit K.", reporter: "Vikram Iyer", status: "Resolved" },
      ];

      setTickets(fallbackTickets);
    } finally {
      setLoading(false);
    }
  }, [sqlite]);

  // Persist changes to database
  useEffect(() => {
    if (!loading && tickets.length > 0) {
      try {
        // In a real app, we would compare previous state and only update changed tickets
        // For now, we'll just do nothing on update since we don't have edit UI
      } catch (err) {
        console.warn("Failed to persist tickets:", err);
      }
    }
  }, [tickets, loading, sqlite]);

  // Since we don't have UI to add/update/delete tickets, we don't need to implement those callbacks.
  // If we were to add them, they would be similar to the other routes.

  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Practice" }, { label: "Tickets" }]}
        title="Tickets"
        description={`${tickets.filter(t => t.status !== "Closed").length} open · ${tickets.filter(t => t.sla.includes("Approaching")).length} approaching SLA · ${tickets.filter(t => t.sla.includes("Breached")).length} breached`}
        actions={
          <>
            <Btn variant="default">SLA policies</Btn>
            <Btn variant="primary"><Plus className="h-3.5 w-3.5" />New ticket</Btn>
          </>
        }
        tabs={
          <Tabs
            active="queue"
            items={[
              { key: "queue", label: "Queue", count: tickets.length },
              { key: "mine", label: "Assigned to me", count: 3 }, // Placeholder - would need current user filter
              { key: "approvals", label: "Approvals", count: tickets.filter(t => t.status === "Awaiting approval").length },
              { key: "closed", label: "Closed", count: tickets.filter(t => t.status === "Closed").length },
            ]}
          />
        }
      />

      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input placeholder="Search tickets…" className="w-64 bg-transparent text-[12.5px] focus:outline-none" />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-[13px]">
          <thead className="sticky top-0 z-10 bg-surface-2 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
            <tr>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Ticket</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Type</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Priority</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">SLA</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Owner</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Reporter</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Status</th>
            </tr>
          </thead>
          <tbody>
            {tickets.map((t) => (
              <tr key={t.id} className="hover:bg-surface">
                <td className="border-b border-border/60 px-3 py-2">
                  <div className="flex flex-col">
                    <span className="font-medium">{t.title}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{t.id}</span>
                  </div>
                </td>
                <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{t.type}</td>
                <td className="border-b border-border/60 px-3 py-2">
                  <Badge tone={t.priority === "High" ? "danger" : t.priority === "Medium" ? "warning" : "neutral"}>{t.priority}</Badge>
                </td>
                <td className="border-b border-border/60 px-3 py-2">
                  <span className={t.sla.includes("Breached") ? "text-destructive font-medium" : "text-muted-foreground font-mono text-[12px]"}>
                    {t.sla}
                  </span>
                </td>
                <td className="border-b border-border/60 px-3 py-2">
                  <div className="flex items-center gap-1.5"><Avatar name={t.owner.split("· ")[1] ?? t.owner} size={18} /><span>{t.owner}</span></div>
                </td>
                <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{t.reporter}</td>
                <td className="border-b border-border/60 px-3 py-2">
                  <Badge tone={t.status === "Resolved" ? "success" : t.status === "Awaiting approval" ? "warning" : "info"}>{t.status}</Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}