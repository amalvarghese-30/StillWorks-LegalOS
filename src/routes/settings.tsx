import { Check } from "lucide-react";
import { Badge, Btn, PageHeader, Panel } from "@/components/page";

const NAV = [
  { group: "Account", items: ["Profile", "Notifications", "Security", "API tokens"] },
  { group: "Workspace", items: ["General", "Members", "Roles & permissions", "Practice areas"] },
  { group: "Billing", items: ["Rate cards", "Invoicing", "Taxes", "Payment methods"] },
  { group: "Integrations", items: ["Email", "Court filing", "Storage", "Calendar sync"] },
  { group: "Advanced", items: ["Audit log", "Data retention", "Export", "Danger zone"] },
];

export default function Settings() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Settings" }]}
        title="Settings"
        description="Personal preferences and firm-wide configuration"
      />

      <div className="grid min-h-0 flex-1 grid-cols-12 overflow-hidden">
        <aside className="col-span-3 min-h-0 overflow-y-auto border-r border-border bg-surface-2/40 p-3">
          {NAV.map((g) => (
            <div key={g.group} className="mb-4">
              <div className="mb-1 px-2 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                {g.group}
              </div>
              <ul className="space-y-0.5 text-[12.5px]">
                {g.items.map((i, idx) => (
                  <li
                    key={i}
                    className={`flex h-7 cursor-pointer items-center rounded-md px-2 ${
                      g.group === "Account" && idx === 0 ? "bg-primary/15 text-foreground" : "text-muted-foreground hover:bg-surface hover:text-foreground"
                    }`}
                  >
                    {i}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </aside>

        <section className="col-span-9 min-h-0 overflow-y-auto p-6">
          <div className="mx-auto max-w-3xl space-y-6">
            <Panel title="Profile">
              <div className="grid grid-cols-2 gap-4 p-4">
                <Field label="Full name" value="Priya Sharma" />
                <Field label="Display name" value="Priya" />
                <Field label="Work email" value="priya.sharma@stillworks.law" />
                <Field label="Role" value="Senior Lawyer" readOnly />
                <Field label="Bar council ID" value="MH/12345/2018" />
                <Field label="Time zone" value="Asia/Kolkata (IST · UTC+5:30)" />
              </div>
              <div className="flex items-center justify-end gap-2 border-t border-border p-3">
                <Btn variant="ghost" size="sm">Cancel</Btn>
                <Btn variant="primary" size="sm"><Check className="h-3.5 w-3.5" />Save changes</Btn>
              </div>
            </Panel>

            <Panel title="Preferences">
              <div className="divide-y divide-border">
                <ToggleRow title="Compact density" desc="Reduce row height across tables and lists." on />
                <ToggleRow title="Reduce motion" desc="Minimise transitions for a calmer interface." />
                <ToggleRow title="Keyboard-first" desc="Enable extended keyboard shortcuts across the app." on />
                <ToggleRow title="Email digest" desc="Daily summary of tasks, comments and deadlines at 08:00." on />
              </div>
            </Panel>

            <Panel title="Sessions">
              <ul className="divide-y divide-border">
                <SessionRow device="Windows 11 · Chrome 141" location="Mumbai, IN" current when="Active now" />
                <SessionRow device="iPad · Safari" location="Mumbai, IN" when="2h ago" />
                <SessionRow device="Windows 11 · Chrome" location="Delhi, IN" when="3d ago" />
              </ul>
            </Panel>
          </div>
        </section>
      </div>
    </div>
  );
}

function Field({ label, value, readOnly }: { label: string; value: string; readOnly?: boolean }) {
  return (
    <div>
      <label className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">{label}</label>
      <input
        defaultValue={value}
        readOnly={readOnly}
        className={`h-8 w-full rounded-md border border-border bg-surface px-2.5 text-[13px] focus:border-primary focus:outline-none ${readOnly ? "text-muted-foreground" : ""}`}
      />
    </div>
  );
}
function ToggleRow({ title, desc, on }: { title: string; desc: string; on?: boolean }) {
  return (
    <div className="flex items-center justify-between px-4 py-3">
      <div>
        <div className="text-[13px] font-medium">{title}</div>
        <div className="text-[12px] text-muted-foreground">{desc}</div>
      </div>
      <button
        className={`relative h-5 w-9 rounded-full transition-colors ${on ? "bg-primary" : "bg-surface-2 border border-border"}`}
        aria-pressed={!!on}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-background shadow transition-transform ${on ? "translate-x-[18px]" : "translate-x-0.5"}`}
        />
      </button>
    </div>
  );
}
function SessionRow({ device, location, when, current }: { device: string; location: string; when: string; current?: boolean }) {
  return (
    <li className="flex items-center gap-3 px-4 py-3 text-[12.5px]">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 font-medium">
          {device}
          {current && <Badge tone="success">This device</Badge>}
        </div>
        <div className="text-muted-foreground">{location} · {when}</div>
      </div>
      {!current && <Btn variant="ghost" size="sm">Revoke</Btn>}
    </li>
  );
}
