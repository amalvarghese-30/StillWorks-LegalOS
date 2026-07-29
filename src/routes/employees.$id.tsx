import { useParams } from "react-router-dom";
import { Mail, MessageSquare, Phone, Shield } from "lucide-react";
import { Avatar, Badge, Btn, PageHeader, Panel, Tabs } from "@/components/page";
import { CollabAvatars, CollabBadge, LastUpdated, LiveBadge, RecordLockBanner } from "@/components/collab";

export default function EmployeeDetail() {
  const { id } = useParams() as { id: string };
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Employees", to: "/employees" }, { label: id }]}
        title="Priya Sharma"
        meta={
          <>
            <span className="font-mono text-[12px] text-muted-foreground">{id}</span>
            <Badge tone="primary">Senior Lawyer</Badge>
            <Badge tone="success">Online</Badge>
            <CollabBadge entityId={id} />
            <LiveBadge label="PROFILE LIVE" />
          </>
        }
        description="Litigation · Mumbai · Joined 12 Aug 2019"
        actions={
          <>
            <CollabAvatars entityId={id} />
            <Btn variant="default"><MessageSquare className="h-3.5 w-3.5" />Message</Btn>
            <Btn variant="default"><Mail className="h-3.5 w-3.5" />Email</Btn>
            <Btn variant="primary"><Shield className="h-3.5 w-3.5" />Edit access</Btn>
          </>
        }
        tabs={
          <Tabs
            active="overview"
            items={[
              { key: "overview", label: "Overview" },
              { key: "cases", label: "Cases", count: 12 },
              { key: "tasks", label: "Tasks", count: 34 },
              { key: "docs", label: "Documents", count: 187 },
              { key: "activity", label: "Activity" },
              { key: "permissions", label: "Permissions" },
              { key: "leave", label: "Leave" },
            ]}
          />
        }
      />
      <RecordLockBanner entityId={id} />
      <div className="flex items-center gap-3 border-b border-border bg-background px-6 py-1.5">
        <LastUpdated entityId={id} />
      </div>

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        <div className="col-span-8 flex flex-col gap-4">
          <Panel title="Profile">
            <div className="grid grid-cols-4 gap-px bg-border">
              <Meta label="Full name" value="Priya A. Sharma" />
              <Meta label="Designation" value="Senior Lawyer" />
              <Meta label="Department" value="Litigation" />
              <Meta label="Reports to" value="Arvind Menon" />
              <Meta label="Bar ID" value="MH/12345/2018" />
              <Meta label="Email" value="priya.sharma@stillworks.law" />
              <Meta label="Phone" value="+91 98200 12345" />
              <Meta label="Emergency" value="+91 98200 98765 (spouse)" />
              <Meta label="Location" value="Mumbai HQ · Desk 4B-12" />
              <Meta label="Time zone" value="Asia/Kolkata" />
              <Meta label="Joined" value="12 Aug 2019" />
              <Meta label="Employee code" value="E-014" />
            </div>
          </Panel>

          <Panel title="Performance · last 30 days">
            <div className="grid grid-cols-4 gap-px bg-border">
              <Kpi label="Billable hours" value="164h" tone="success" />
              <Kpi label="Realization" value="94%" tone="success" />
              <Kpi label="Tasks closed" value="52" />
              <Kpi label="Avg. resp. time" value="1.2h" />
            </div>
          </Panel>

          <Panel title="Skills & practice areas">
            <div className="flex flex-wrap gap-1.5 p-3">
              {["Commercial litigation", "Arbitration", "IP disputes", "Contract advisory", "Corporate M&A", "Compliance", "Mediation", "Appellate practice"].map((s) => (
                <Badge key={s} tone="neutral">{s}</Badge>
              ))}
            </div>
          </Panel>

          <Panel title="Recent activity">
            <ul className="divide-y divide-border">
              {[
                "Filed response to interrogatories on CS-2118 · 12 min ago",
                "Uploaded Motion_v4.pdf to CS-2041 · 38 min ago",
                "Approved ticket TK-1408 (Expense reimbursement) · 1 hr ago",
                "Logged 2h to CL-0087 (Northwind advisory) · 2 hr ago",
                "Commented on CS-2041 § 4.2 · 3 hr ago",
              ].map((a, i) => (
                <li key={i} className="px-3 py-2.5 text-[12.5px] text-muted-foreground">{a}</li>
              ))}
            </ul>
          </Panel>
        </div>

        <aside className="col-span-4 flex flex-col gap-4">
          <Panel title="Reporting line">
            <div className="p-3 text-[12.5px]">
              <Line name="Arvind Menon" role="Super Admin · Managing Partner" />
              <div className="my-1 ml-3 border-l border-border pl-3 text-[11px] text-muted-foreground">↑ reports to</div>
              <Line name="Priya Sharma" role="Senior Lawyer" self />
              <div className="my-1 ml-3 border-l border-border pl-3 text-[11px] text-muted-foreground">↓ manages</div>
              <Line name="Rohan Mehta" role="Lawyer" />
              <Line name="Anika Rao" role="Junior Lawyer" />
              <Line name="Vikram Iyer" role="Legal Associate" />
            </div>
          </Panel>

          <Panel title="Access & roles">
            <ul className="divide-y divide-border text-[12.5px]">
              <li className="flex items-center justify-between px-3 py-2"><span>Senior Lawyer</span><Badge tone="primary">Primary</Badge></li>
              <li className="flex items-center justify-between px-3 py-2"><span>Case reviewer</span><Badge>Custom</Badge></li>
              <li className="flex items-center justify-between px-3 py-2"><span>Billing approver</span><Badge>Custom</Badge></li>
            </ul>
          </Panel>

          <Panel title="Leave balance · FY26">
            <div className="grid grid-cols-3 gap-px bg-border">
              <Kpi label="Casual" value="6 / 12" />
              <Kpi label="Sick" value="9 / 12" />
              <Kpi label="Earned" value="14 / 21" />
            </div>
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
function Kpi({ label, value, tone }: { label: string; value: string; tone?: "success" }) {
  return (
    <div className="bg-surface px-3 py-3">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{label}</div>
      <div className={`mt-1 text-[16px] font-semibold tabular-nums ${tone === "success" ? "text-success" : ""}`}>{value}</div>
    </div>
  );
}
function Line({ name, role, self }: { name: string; role: string; self?: boolean }) {
  return (
    <div className={`flex items-center gap-2 rounded-md px-1 py-1 ${self ? "bg-primary/10" : ""}`}>
      <Avatar name={name} size={22} />
      <div className="min-w-0 leading-tight">
        <div className="truncate text-[12.5px] font-medium">{name}</div>
        <div className="truncate text-[11px] text-muted-foreground">{role}</div>
      </div>
    </div>
  );
}
