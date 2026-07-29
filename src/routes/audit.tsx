import { Download, Filter, Search, ShieldAlert } from "lucide-react";
import { Avatar, Badge, Btn, PageHeader, Panel, Tabs } from "@/components/page";

type Ev = { ts: string; actor: string; ip: string; action: string; target: string; category: string; result: "success" | "denied" | "warn"; hash: string };

const EVENTS: Ev[] = [
  { ts: "2026-07-21 14:32:11", actor: "Priya Sharma",  ip: "10.14.2.101", action: "document.download", target: "Motion_to_Dismiss_v4.pdf",          category: "Document",   result: "success", hash: "a1f4…9b2" },
  { ts: "2026-07-21 14:29:48", actor: "Rohan Mehta",   ip: "10.14.2.113", action: "case.update",       target: "CS-2041 · status → Filed",           category: "Case",       result: "success", hash: "88c0…12e" },
  { ts: "2026-07-21 14:22:03", actor: "Anika Rao",     ip: "10.14.2.128", action: "auth.login",        target: "session:sess_88fa",                  category: "Auth",       result: "success", hash: "77b1…4de" },
  { ts: "2026-07-21 14:18:52", actor: "system",        ip: "—",           action: "role.permission_change", target: "Junior Lawyer + case.export",    category: "Permission", result: "warn",    hash: "9a12…c31" },
  { ts: "2026-07-21 14:11:07", actor: "Vikram Iyer",   ip: "203.145.7.9", action: "auth.login_failed", target: "wrong password × 3",                 category: "Auth",       result: "denied",  hash: "6bce…a04" },
  { ts: "2026-07-21 14:04:41", actor: "Meera Nair",    ip: "10.14.2.144", action: "document.upload",   target: "Witness_Statement_R.docx",           category: "Document",   result: "success", hash: "4d1e…08a" },
  { ts: "2026-07-21 13:58:22", actor: "Arvind Menon",  ip: "10.14.1.4",   action: "user.invite",       target: "devika.b@stillworks.law · Office",   category: "Admin",      result: "success", hash: "31af…7cc" },
  { ts: "2026-07-21 13:44:19", actor: "Priya Sharma",  ip: "10.14.2.101", action: "ticket.approve",    target: "TK-1408 · Expense reimbursement",    category: "Ticket",     result: "success", hash: "27d3…901" },
  { ts: "2026-07-21 13:32:00", actor: "Rohan Mehta",   ip: "10.14.2.113", action: "case.assign",       target: "CS-2118 → Anika Rao",                category: "Case",       result: "success", hash: "8802…5aa" },
  { ts: "2026-07-21 13:20:47", actor: "system",        ip: "—",           action: "config.change",     target: "Session timeout 30m → 15m",          category: "Config",     result: "warn",    hash: "1b7c…3f0" },
  { ts: "2026-07-21 13:11:14", actor: "Anika Rao",     ip: "10.14.2.128", action: "document.delete",   target: "Draft_Old_v1.docx",                  category: "Document",   result: "success", hash: "5c99…2ab" },
  { ts: "2026-07-21 12:58:03", actor: "Priya Sharma",  ip: "10.14.2.101", action: "password.change",   target: "self",                               category: "Auth",       result: "success", hash: "b230…14e" },
];

const FACETS = [
  { label: "Category", values: ["All", "Auth", "Case", "Document", "Ticket", "Permission", "Admin", "Config"] },
  { label: "Result",   values: ["All", "Success", "Denied", "Warning"] },
  { label: "Actor",    values: ["Anyone", "Priya Sharma", "Rohan Mehta", "Anika Rao", "System"] },
];

export default function AuditView() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Audit log" }]}
        title="Audit log"
        description="Immutable · signed with per-firm key · retention 7 years"
        actions={
          <>
            <Btn variant="default"><Filter className="h-3.5 w-3.5" />Filters</Btn>
            <Btn variant="default"><Download className="h-3.5 w-3.5" />Export CSV</Btn>
            <Btn variant="primary"><ShieldAlert className="h-3.5 w-3.5" />Verify integrity</Btn>
          </>
        }
        tabs={
          <Tabs
            active="all"
            items={[
              { key: "all", label: "All events", count: 14892 },
              { key: "auth", label: "Auth", count: 1203 },
              { key: "case", label: "Case" },
              { key: "doc", label: "Document" },
              { key: "perm", label: "Permission" },
              { key: "admin", label: "Admin" },
              { key: "failed", label: "Denied", count: 41 },
            ]}
          />
        }
      />

      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-border bg-background px-4">
        <div className="flex h-7 items-center gap-1.5 rounded-md border border-border bg-surface px-2">
          <Search className="h-3.5 w-3.5 text-muted-foreground" />
          <input placeholder="Search actor, target, hash…" className="w-72 bg-transparent text-[12.5px] focus:outline-none" />
        </div>
        <div className="ml-auto flex items-center gap-1.5 text-[11.5px] text-muted-foreground">
          <span>Range</span>
          <button className="rounded border border-border bg-surface px-2 py-0.5">Last 24h</button>
          <button className="rounded border border-border bg-surface px-2 py-0.5">7d</button>
          <button className="rounded border border-border bg-surface px-2 py-0.5">30d</button>
          <button className="rounded border border-border bg-surface px-2 py-0.5">Custom…</button>
        </div>
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-12 overflow-hidden">
        <aside className="col-span-3 min-h-0 overflow-y-auto border-r border-border bg-surface-2/40 p-3">
          {FACETS.map((f) => (
            <div key={f.label} className="mb-4">
              <div className="mb-1.5 px-1 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">{f.label}</div>
              <ul className="space-y-0.5 text-[12.5px]">
                {f.values.map((v, i) => (
                  <li key={v} className={`flex cursor-pointer items-center justify-between rounded px-2 py-1 ${i === 0 ? "bg-surface text-foreground" : "text-muted-foreground hover:bg-surface hover:text-foreground"}`}>
                    <span>{v}</span>
                    <span className="font-mono text-[10.5px] text-muted-foreground">{Math.floor(Math.random() * 900) + 30}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        <section className="col-span-9 min-h-0 overflow-auto">
          <table className="w-full border-separate border-spacing-0 text-[12.5px]">
            <thead className="sticky top-0 z-10 bg-surface-2 text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground">
              <tr>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Timestamp</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Actor · IP</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Action</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Target</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Category</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Result</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Hash</th>
              </tr>
            </thead>
            <tbody>
              {EVENTS.map((e, i) => (
                <tr key={i} className="hover:bg-surface">
                  <td className="border-b border-border/60 px-3 py-2 font-mono text-[11.5px] text-muted-foreground">{e.ts}</td>
                  <td className="border-b border-border/60 px-3 py-2">
                    <div className="flex items-center gap-1.5">
                      {e.actor !== "system" && <Avatar name={e.actor} size={18} />}
                      <span className={e.actor === "system" ? "font-mono text-[11.5px] text-muted-foreground" : "font-medium"}>{e.actor}</span>
                      <span className="font-mono text-[10.5px] text-muted-foreground">· {e.ip}</span>
                    </div>
                  </td>
                  <td className="border-b border-border/60 px-3 py-2 font-mono text-[11.5px]">{e.action}</td>
                  <td className="border-b border-border/60 px-3 py-2 text-muted-foreground">{e.target}</td>
                  <td className="border-b border-border/60 px-3 py-2"><Badge>{e.category}</Badge></td>
                  <td className="border-b border-border/60 px-3 py-2">
                    <Badge tone={e.result === "success" ? "success" : e.result === "denied" ? "danger" : "warning"}>{e.result}</Badge>
                  </td>
                  <td className="border-b border-border/60 px-3 py-2 font-mono text-[10.5px] text-muted-foreground">{e.hash}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex items-center justify-between border-t border-border px-4 py-2 text-[11.5px] text-muted-foreground">
            <span>Showing 12 of 14,892 events</span>
            <div className="flex items-center gap-1">
              <Btn variant="ghost" size="sm">Prev</Btn>
              <Btn variant="default" size="sm">Next</Btn>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
