import { useState } from "react";
import { Kanban, type KanbanCard } from "@/components/kanban";
import { PageHeader, Btn, Badge } from "@/components/page";
import { pushToast } from "@/components/enterprise";

const INIT: Record<string, KanbanCard[]> = {
  submitted: [
    { id: "AP-4021", title: "Motion to Dismiss — CS-2041", meta: "AP-4021 · Doc", assignee: "Priya Kaur", priority: "high", tags: ["Litigation", "SLA 2d"] },
    { id: "AP-4033", title: "Invoice #INV-8842 — Northwind", meta: "AP-4033 · Bill", assignee: "Rohan Mehta", priority: "med", tags: ["Corporate", "₹4.2 L"] },
    { id: "AP-4048", title: "NDA amendment — Aeon Labs", meta: "AP-4048 · Doc", assignee: "Anika Rao", priority: "low", tags: ["IP"] },
  ],
  review: [
    { id: "AP-4009", title: "Retainer — Astra Holdings", meta: "AP-4009 · Contract", assignee: "Vikas Iyer", priority: "urgent", tags: ["Corporate", "SLA 6h"] },
    { id: "AP-4017", title: "Settlement offer — CS-2118", meta: "AP-4017 · Case action", assignee: "Priya Kaur", priority: "high", tags: ["Litigation"] },
  ],
  changes: [
    { id: "AP-3998", title: "Court affidavit v2 — CS-1988", meta: "AP-3998 · Doc", assignee: "Meera Joshi", priority: "med", tags: ["Litigation"] },
  ],
  approved: [
    { id: "AP-3970", title: "Vendor MSA — CloudBridge", meta: "AP-3970 · Contract", assignee: "Rohan Mehta", priority: "low", tags: ["Corporate"] },
    { id: "AP-3961", title: "Expense report — Q2 travel", meta: "AP-3961 · Bill", assignee: "Suman Das", priority: "low", tags: ["Finance"] },
  ],
  rejected: [
    { id: "AP-3944", title: "Draft — public statement", meta: "AP-3944 · Comms", assignee: "Rahul Shah", priority: "med", tags: ["PR"] },
  ],
};

const COLUMNS = [
  { key: "submitted", title: "Submitted", tone: "info" as const, wip: 12 },
  { key: "review", title: "In review", tone: "warning" as const, wip: 6 },
  { key: "changes", title: "Changes requested", tone: "danger" as const },
  { key: "approved", title: "Approved", tone: "success" as const },
  { key: "rejected", title: "Rejected", tone: "danger" as const },
];

export default function ApprovalsPage() {
  const [cards, setCards] = useState(INIT);
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Approvals"
        description="Documents, invoices and case actions awaiting sign-off."
        breadcrumbs={[{ label: "Practice" }, { label: "Approvals" }]}
        meta={<><Badge tone="warning">3 SLA at risk</Badge><Badge tone="info">14 pending</Badge></>}
        actions={<><Btn variant="outline">Filter</Btn><Btn variant="primary">New approval</Btn></>}
      />
      <div className="min-h-0 flex-1">
        <Kanban
          columns={COLUMNS}
          cards={cards}
          onMove={(id, from, to) => {
            setCards((prev) => {
              const card = prev[from].find((c) => c.id === id);
              if (!card) return prev;
              const next = { ...prev, [from]: prev[from].filter((c) => c.id !== id), [to]: [card, ...prev[to]] };
              pushToast({ title: `Moved ${id}`, description: `→ ${COLUMNS.find((c) => c.key === to)?.title}`, tone: "success", undo: () => setCards(prev) });
              return next;
            });
          }}
        />
      </div>
    </div>
  );
}
