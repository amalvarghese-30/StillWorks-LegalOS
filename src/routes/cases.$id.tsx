import { useParams } from "react-router-dom";
import {
  Bell,
  Briefcase,
  CalendarDays,
  ChevronRight,
  Clock,
  FileText,
  Gavel,
  Landmark,
  MoreHorizontal,
  Paperclip,
  Send,
  Star,
} from "lucide-react";
import { Avatar, Badge, Btn, PageHeader, Panel, Tabs } from "@/components/page";
import { CollabAvatars, CollabBadge, LastUpdated, LiveBadge, RecordLockBanner } from "@/components/collab";

export default function CaseDetail() {
  const { id } = useParams() as { id: string };
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[
          { label: "Practice" },
          { label: "Cases", to: "/cases" },
          { label: id },
        ]}
        title="Kaur v. Meridian Holdings"
        meta={
          <>
            <span className="font-mono text-[12px] text-muted-foreground">{id}</span>
            <Badge tone="success">Active</Badge>
            <Badge tone="danger">High priority</Badge>
            <CollabBadge entityId={id} />
            <LiveBadge label="CASE LIVE" />
          </>
        }
        description="Litigation · Discovery stage · Bombay High Court · Opened 04 Mar 2026"
        actions={
          <>
            <CollabAvatars entityId={id} />
            <Btn variant="default"><Star className="h-3.5 w-3.5" /> Watch</Btn>
            <Btn variant="default"><Bell className="h-3.5 w-3.5" /> Subscribe</Btn>
            <Btn variant="primary">New task</Btn>
            <Btn variant="ghost" size="sm"><MoreHorizontal className="h-4 w-4" /></Btn>
          </>
        }
        tabs={
          <Tabs
            active="overview"
            items={[
              { key: "overview", label: "Overview" },
              { key: "tasks", label: "Tasks", count: 14 },
              { key: "docs", label: "Documents", count: 62 },
              { key: "hearings", label: "Hearings", count: 5 },
              { key: "billing", label: "Billing" },
              { key: "notes", label: "Notes" },
              { key: "chat", label: "Chat", count: 27 },
              { key: "members", label: "Members", count: 6 },
              { key: "activity", label: "Activity" },
              { key: "audit", label: "Audit" },
              { key: "related", label: "Related" },
            ]}
          />
        }
      />
      <RecordLockBanner entityId={id} />
      <div className="flex items-center gap-3 border-b border-border bg-background px-6 py-1.5">
        <LastUpdated entityId={id} />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        {/* Main column */}
        <div className="col-span-8 flex flex-col gap-4">
          <Panel title="Summary">
            <div className="grid grid-cols-4 gap-px bg-border">
              <Meta label="Client" value="Ravinder Kaur" />
              <Meta label="Opposing counsel" value="Malhotra & Co." />
              <Meta label="Court" value="Bombay HC · Ct 14" />
              <Meta label="Matter value" value="₹42.00 L" />
              <Meta label="Opened" value="04 Mar 2026" />
              <Meta label="Next hearing" value="22 Jul 2026" />
              <Meta label="Practice area" value="Litigation" />
              <Meta label="Fee arrangement" value="Retainer + Success" />
            </div>
            <div className="border-t border-border p-3 text-[13px] leading-relaxed text-muted-foreground">
              Dispute over the enforceability of a share purchase agreement dated 18 Nov 2024.
              Client alleges misrepresentation of material financial obligations. Discovery
              closes 12 Aug; expert report due 05 Aug.
            </div>
          </Panel>

          <Panel title="Timeline" action={<Btn variant="ghost" size="sm">Add event</Btn>}>
            <ol className="relative px-4 py-3">
              {TIMELINE.map((e, i) => (
                <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                  <div className="flex flex-col items-center">
                    <div className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border ${e.tone === "primary" ? "border-primary/40 bg-primary/15 text-primary" : "border-border bg-surface-2 text-muted-foreground"}`}>
                      <e.icon className="h-3 w-3" />
                    </div>
                    {i < TIMELINE.length - 1 && <div className="w-px flex-1 bg-border" />}
                  </div>
                  <div className="min-w-0 flex-1 pb-1">
                    <div className="flex items-center gap-2 text-[12.5px]">
                      <span className="font-medium">{e.title}</span>
                      <span className="text-muted-foreground">· {e.date}</span>
                    </div>
                    <div className="text-[12px] text-muted-foreground">{e.detail}</div>
                  </div>
                </li>
              ))}
            </ol>
          </Panel>

          <Panel
            title="Comments"
            action={
              <div className="flex items-center gap-1">
                <Btn variant="ghost" size="sm">All</Btn>
                <Btn variant="ghost" size="sm">Internal</Btn>
                <Btn variant="ghost" size="sm">Client-visible</Btn>
              </div>
            }
          >
            <ul className="divide-y divide-border">
              {COMMENTS.map((c, i) => (
                <li key={i} className="flex gap-2.5 px-4 py-3">
                  <Avatar name={c.name} size={26} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 text-[12.5px]">
                      <span className="font-medium">{c.name}</span>
                      <span className="text-muted-foreground">{c.when}</span>
                      {c.internal && <Badge tone="warning">Internal</Badge>}
                    </div>
                    <div className="mt-0.5 text-[13px] leading-relaxed">{c.body}</div>
                  </div>
                </li>
              ))}
            </ul>
            <div className="border-t border-border p-3">
              <div className="flex items-start gap-2 rounded-md border border-border bg-background p-2 focus-within:border-primary">
                <Avatar name="Priya Sharma" size={24} />
                <input
                  placeholder="Write a comment…  @mention teammates, drag files to attach"
                  className="min-h-8 flex-1 bg-transparent text-[13px] placeholder:text-muted-foreground focus:outline-none"
                />
                <Btn variant="ghost" size="sm"><Paperclip className="h-3.5 w-3.5" /></Btn>
                <Btn variant="primary" size="sm"><Send className="h-3.5 w-3.5" />Send</Btn>
              </div>
            </div>
          </Panel>
        </div>

        {/* Right rail */}
        <aside className="col-span-4 flex flex-col gap-4">
          <Panel title="People">
            <div className="p-3">
              <div className="mb-3">
                <Label>Lead</Label>
                <PersonRow name="Priya Sharma" role="Senior Lawyer" />
              </div>
              <div className="mb-3">
                <Label>Team</Label>
                <PersonRow name="Rohan Mehta" role="Lawyer" />
                <PersonRow name="Anika Rao" role="Jr. Lawyer" />
                <PersonRow name="Meera Nair" role="Documentation" />
              </div>
              <div>
                <Label>Client contact</Label>
                <PersonRow name="Ravinder Kaur" role="Managing Director" />
              </div>
            </div>
          </Panel>

          <Panel title="Key documents" action={<Btn variant="ghost" size="sm">All</Btn>}>
            <ul className="divide-y divide-border">
              {DOCS.map((d) => (
                <li key={d.name} className="flex items-center gap-2.5 px-3 py-2.5">
                  <div className="flex h-7 w-7 items-center justify-center rounded border border-border bg-surface-2 text-muted-foreground">
                    <FileText className="h-3.5 w-3.5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-medium">{d.name}</div>
                    <div className="text-[11px] text-muted-foreground">v{d.v} · {d.by} · {d.when}</div>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Related">
            <ul className="divide-y divide-border">
              <RelRow icon={Briefcase} label="Kaur — earlier arbitration" meta="CS-1774" />
              <RelRow icon={Landmark} label="Meridian Holdings Ltd." meta="CL-0142" />
              <RelRow icon={Gavel} label="SPA Enforceability Precedents" meta="RSRCH-88" />
            </ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface px-3 py-2.5">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{label}</div>
      <div className="mt-0.5 text-[13px] font-medium">{value}</div>
    </div>
  );
}
function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{children}</div>;
}
function PersonRow({ name, role }: { name: string; role: string }) {
  return (
    <div className="flex items-center gap-2 py-1">
      <Avatar name={name} size={22} />
      <div className="min-w-0 flex-1 leading-tight">
        <div className="truncate text-[12.5px] font-medium">{name}</div>
        <div className="truncate text-[11px] text-muted-foreground">{role}</div>
      </div>
    </div>
  );
}
function RelRow({ icon: Icon, label, meta }: { icon: any; label: string; meta: string }) {
  return (
    <li className="flex items-center gap-2 px-3 py-2 text-[12.5px] hover:bg-surface">
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="font-mono text-[11px] text-muted-foreground">{meta}</span>
    </li>
  );
}

const TIMELINE = [
  { icon: Gavel, title: "Hearing scheduled", detail: "Bombay HC · Court 14 · 10:30", date: "22 Jul", tone: "primary" },
  { icon: FileText, title: "Draft motion uploaded (v4)", detail: "By Rohan Mehta", date: "20 Jul" },
  { icon: Clock, title: "Discovery response filed", detail: "Response set 2 filed with registrar", date: "18 Jul" },
  { icon: CalendarDays, title: "Case management conference", detail: "Directions issued for expert report by 05 Aug", date: "14 Jul" },
  { icon: Briefcase, title: "Case opened", detail: "Retainer executed with client", date: "04 Mar" },
];

const COMMENTS = [
  { name: "Rohan Mehta", when: "12 min ago", body: "Uploaded v4 with all opposing-party corrections. Please review §3.2 — I've flagged two clauses.", internal: true },
  { name: "Priya Sharma", when: "1 hr ago", body: "Client agrees to the mediation window in the last week of August. Let's move CS-2064 forward as backup.", internal: false },
  { name: "Anika Rao", when: "Yesterday", body: "Precedent search complete — 4 relevant judgments attached in the Research folder.", internal: true },
];

const DOCS = [
  { name: "Motion to Dismiss — Draft v4.docx", v: 4, by: "R. Mehta", when: "2h ago" },
  { name: "Discovery Response Set 2.pdf", v: 1, by: "P. Sharma", when: "3d ago" },
  { name: "SPA — annotated.pdf", v: 2, by: "A. Rao", when: "1w ago" },
  { name: "Client witness statement.docx", v: 3, by: "M. Nair", when: "2w ago" },
];
