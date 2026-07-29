import { Mail, Send } from "lucide-react";
import { Badge, Btn, PageHeader, Panel } from "@/components/page";

const TEMPLATES = [
  { key: "user.invite",        name: "User invitation",       lang: "en", updated: "12 Jul 2026", sends: 42 },
  { key: "user.reset",         name: "Password reset",        lang: "en", updated: "12 Jul 2026", sends: 18 },
  { key: "digest.daily",       name: "Daily digest",          lang: "en", updated: "01 Jul 2026", sends: 8214 },
  { key: "task.assigned",      name: "Task assigned",         lang: "en", updated: "20 May 2026", sends: 1204 },
  { key: "case.hearing",       name: "Hearing reminder",      lang: "en", updated: "20 May 2026", sends: 302 },
  { key: "ticket.sla_warn",    name: "Ticket SLA warning",    lang: "en", updated: "18 Apr 2026", sends: 88 },
  { key: "billing.invoice",    name: "Invoice sent",          lang: "en", updated: "10 Apr 2026", sends: 411 },
];

export default function EmailAdmin() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Administration", to: "/administration" }, { label: "Email" }]}
        title="Email configuration"
        description="SMTP · sender domain · templates · deliverability"
        actions={<Btn variant="primary"><Send className="h-3.5 w-3.5" />Send test email</Btn>}
      />

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        <div className="col-span-8 flex flex-col gap-4">
          <Panel title="SMTP">
            <div className="grid grid-cols-2 gap-4 p-4">
              <Field label="Host" value="smtp.postmarkapp.com" />
              <Field label="Port" value="587 · STARTTLS" />
              <Field label="Username" value="notifications@stillworks.law" />
              <Field label="From address" value="notifications@stillworks.law" />
              <Field label="Reply-to" value="no-reply@stillworks.law" />
              <Field label="Bounce address" value="bounces+xyz@stillworks.law" />
            </div>
          </Panel>

          <Panel title="Templates">
            <table className="w-full text-[13px]">
              <thead className="bg-surface-2 text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Template</th>
                  <th className="px-3 py-2 text-left font-semibold">Key</th>
                  <th className="px-3 py-2 text-left font-semibold">Locale</th>
                  <th className="px-3 py-2 text-right font-semibold">Sends · 30d</th>
                  <th className="px-3 py-2 text-left font-semibold">Updated</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {TEMPLATES.map((t) => (
                  <tr key={t.key} className="hover:bg-surface">
                    <td className="px-3 py-2 font-medium">{t.name}</td>
                    <td className="px-3 py-2 font-mono text-[11.5px] text-muted-foreground">{t.key}</td>
                    <td className="px-3 py-2 text-muted-foreground">{t.lang}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{t.sends.toLocaleString()}</td>
                    <td className="px-3 py-2 text-muted-foreground">{t.updated}</td>
                    <td className="px-3 py-2 text-right"><Btn variant="ghost" size="sm">Edit</Btn></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>

        <aside className="col-span-4 flex flex-col gap-4">
          <Panel title="Domain authentication">
            <ul className="divide-y divide-border p-1 text-[12.5px]">
              <Row label="SPF" value="Aligned"  tone="success" />
              <Row label="DKIM" value="Valid · 2048-bit" tone="success" />
              <Row label="DMARC" value="p=quarantine" tone="success" />
              <Row label="MX" value="Verified · 5 hosts" tone="success" />
              <Row label="TLS-RPT" value="Configured" tone="success" />
            </ul>
          </Panel>

          <Panel title="Deliverability · 30d">
            <div className="grid grid-cols-2 gap-px bg-border">
              <Kpi label="Delivered"   value="10,842" />
              <Kpi label="Bounced"     value="41" />
              <Kpi label="Complaints"  value="2" />
              <Kpi label="Open rate"   value="72%" />
            </div>
          </Panel>

          <Panel title="Sending domain">
            <div className="flex items-center gap-2 p-3 text-[13px]">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="font-mono">notifications@stillworks.law</span>
              <Badge tone="success">Verified</Badge>
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <label className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">{label}</label>
      <input defaultValue={value} className="h-8 w-full rounded-md border border-border bg-surface px-2.5 font-mono text-[12.5px] focus:border-primary focus:outline-none" />
    </div>
  );
}
function Row({ label, value, tone }: { label: string; value: string; tone?: "success" }) {
  return (
    <li className="flex items-center justify-between px-3 py-2">
      <span className="text-muted-foreground">{label}</span>
      <Badge tone={tone as any ?? "neutral"}>{value}</Badge>
    </li>
  );
}
function Kpi({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface px-3 py-3">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{label}</div>
      <div className="mt-1 text-[16px] font-semibold tabular-nums">{value}</div>
    </div>
  );
}
