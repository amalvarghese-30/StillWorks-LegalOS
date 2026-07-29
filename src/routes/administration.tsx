import { Plus, Search, ShieldCheck } from "lucide-react";
import { Avatar, Badge, Btn, PageHeader, Panel, Tabs } from "@/components/page";

const PEOPLE = [
  { name: "Arvind Menon", role: "Super Admin", email: "arvind@stillworks.law", status: "Active", last: "Now" },
  { name: "Priya Sharma", role: "Senior Lawyer", email: "priya.sharma@stillworks.law", status: "Active", last: "2 min ago" },
  { name: "Rohan Mehta", role: "Lawyer", email: "rohan.mehta@stillworks.law", status: "Active", last: "12 min ago" },
  { name: "Anika Rao", role: "Junior Lawyer", email: "anika.rao@stillworks.law", status: "Active", last: "1 hr ago" },
  { name: "Vikram Iyer", role: "Legal Associate", email: "vikram.iyer@stillworks.law", status: "Active", last: "Today" },
  { name: "Meera Nair", role: "Documentation Executive", email: "meera.nair@stillworks.law", status: "Active", last: "Yesterday" },
  { name: "Farah Sheikh", role: "Receptionist", email: "farah.sheikh@stillworks.law", status: "Active", last: "Today" },
  { name: "Suresh Iyengar", role: "Accountant", email: "suresh.i@stillworks.law", status: "Active", last: "Today" },
  { name: "Devika Bhat", role: "Office Staff", email: "devika.b@stillworks.law", status: "Invited", last: "—" },
];

export default function Administration() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Administration" }]}
        title="Administration"
        description="47 people · 8 roles · SOC 2 controls active"
        actions={
          <>
            <Btn variant="default"><ShieldCheck className="h-3.5 w-3.5" />Audit log</Btn>
            <Btn variant="primary"><Plus className="h-3.5 w-3.5" />Invite person</Btn>
          </>
        }
        tabs={
          <Tabs
            active="people"
            items={[
              { key: "people", label: "People", count: 47 },
              { key: "roles", label: "Roles", count: 8 },
              { key: "teams", label: "Teams", count: 6 },
              { key: "audit", label: "Audit" },
              { key: "compliance", label: "Compliance" },
            ]}
          />
        }
      />

      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input placeholder="Search people…" className="w-64 bg-transparent text-[12.5px] focus:outline-none" />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-auto">
        <table className="w-full border-separate border-spacing-0 text-[13px]">
          <thead className="sticky top-0 z-10 bg-surface-2 text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
            <tr>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Person</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Role</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Email</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Status</th>
              <th className="border-b border-border px-3 py-2 text-left font-semibold">Last active</th>
            </tr>
          </thead>
          <tbody>
            {PEOPLE.map((p) => (
              <tr key={p.email} className="hover:bg-surface">
                <td className="border-b border-border/60 px-3 py-2">
                  <div className="flex items-center gap-2">
                    <Avatar name={p.name} size={24} />
                    <span className="font-medium">{p.name}</span>
                  </div>
                </td>
                <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{p.role}</td>
                <td className="border-b border-border/60 px-3 py-2 font-mono text-[12px] text-muted-foreground">{p.email}</td>
                <td className="border-b border-border/60 px-3 py-2">
                  <Badge tone={p.status === "Active" ? "success" : "warning"}>{p.status}</Badge>
                </td>
                <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{p.last}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
