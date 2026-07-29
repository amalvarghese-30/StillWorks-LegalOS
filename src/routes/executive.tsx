import { Activity, AlertTriangle, ArrowUpRight, Briefcase, DollarSign, FileCheck2, ShieldAlert, TrendingDown, TrendingUp, Users } from "lucide-react";
import { PageHeader, Panel, Badge, Btn, AvatarStack } from "@/components/page";
import { WorkloadBar } from "@/components/enterprise";
import { useRole } from "@/lib/rbac";

const KPI = [
  { label: "Active matters", value: "384", delta: "+12", tone: "up", icon: Briefcase },
  { label: "Billable this month", value: "₹4.82 Cr", delta: "+8.4%", tone: "up", icon: DollarSign },
  { label: "Realization rate", value: "87.2%", delta: "-1.1%", tone: "down", icon: TrendingDown },
  { label: "SLA breach rate", value: "2.4%", delta: "-0.6%", tone: "up", icon: FileCheck2 },
];

const DEPT = [
  { name: "Litigation", cases: 128, util: 88, revenue: "₹1.92 Cr", head: "R. Deshpande" },
  { name: "Corporate", cases: 96, util: 74, revenue: "₹1.31 Cr", head: "P. Kaur" },
  { name: "IP", cases: 54, util: 92, revenue: "₹68 L", head: "A. Rao" },
  { name: "Tax & Regulatory", cases: 41, util: 61, revenue: "₹42 L", head: "V. Iyer" },
  { name: "Real Estate", cases: 65, util: 79, revenue: "₹89 L", head: "M. Khanna" },
];

const ALERTS = [
  { sev: "critical", title: "5 SLA breaches on active tickets", at: "12 min ago" },
  { sev: "warning", title: "Anomalous login: 3 attempts from new IP · S. Verma", at: "1 hr ago" },
  { sev: "warning", title: "Backup slower than baseline (+42%)", at: "3 hr ago" },
  { sev: "info", title: "Q3 audit prep due in 14 days", at: "yesterday" },
];

export default function ExecutivePage() {
  const { role } = useRole();
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Executive dashboard"
        description={`${role.greeting} — firmwide, realtime.`}
        breadcrumbs={[{ label: "Insights" }, { label: "Executive" }]}
        actions={<><Btn variant="outline">Export</Btn><Btn variant="primary">Schedule report</Btn></>}
      />
      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4">
        <div className="grid grid-cols-4 gap-3">
          {KPI.map((k) => {
            const Icon = k.icon;
            return (
              <div key={k.label} className="rounded-lg border border-border bg-surface p-3">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span className="text-[11px] font-medium uppercase tracking-wider">{k.label}</span>
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="mt-1.5 flex items-baseline justify-between">
                  <span className="text-[22px] font-semibold tracking-tight">{k.value}</span>
                  <span className={`inline-flex items-center gap-0.5 text-[11.5px] font-medium ${k.tone === "up" ? "text-success" : "text-destructive"}`}>
                    {k.tone === "up" ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                    {k.delta}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Panel title="Department performance" className="col-span-2">
            <table className="w-full text-[12.5px]">
              <thead className="border-b border-border text-muted-foreground">
                <tr className="text-left">
                  <th className="px-3 py-2 font-medium">Department</th>
                  <th className="px-3 py-2 font-medium">Head</th>
                  <th className="px-3 py-2 font-medium">Matters</th>
                  <th className="px-3 py-2 font-medium">Utilization</th>
                  <th className="px-3 py-2 text-right font-medium">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {DEPT.map((d) => (
                  <tr key={d.name} className="hover:bg-surface-2/60">
                    <td className="px-3 py-2 font-medium">{d.name}</td>
                    <td className="px-3 py-2 text-muted-foreground">{d.head}</td>
                    <td className="px-3 py-2 font-mono">{d.cases}</td>
                    <td className="px-3 py-2"><WorkloadBar allocated={d.util} capacity={100} compact /></td>
                    <td className="px-3 py-2 text-right font-mono">{d.revenue}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
          <Panel title="Security & risk">
            <ul className="divide-y divide-border">
              {ALERTS.map((a, i) => (
                <li key={i} className="flex items-start gap-2 px-3 py-2.5">
                  <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded ${
                    a.sev === "critical" ? "bg-destructive/15 text-destructive" : a.sev === "warning" ? "bg-warning/15 text-warning" : "bg-info/15 text-info"
                  }`}>
                    {a.sev === "critical" ? <ShieldAlert className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[12.5px]">{a.title}</div>
                    <div className="mt-0.5 font-mono text-[10.5px] text-muted-foreground">{a.at}</div>
                  </div>
                  <ArrowUpRight className="mt-1 h-3 w-3 text-muted-foreground" />
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <Panel title="Capacity heatmap">
            <div className="grid grid-cols-7 gap-0.5 p-3">
              {Array.from({ length: 7 * 6 }).map((_, i) => {
                const v = (Math.sin(i * 1.3) + 1) / 2;
                const opacity = 0.15 + v * 0.85;
                return <div key={i} className="aspect-square rounded-sm bg-primary" style={{ opacity }} />;
              })}
            </div>
            <div className="flex items-center justify-between border-t border-border px-3 py-2 text-[10.5px] text-muted-foreground">
              <span>Mon</span><span>Wed</span><span>Fri</span><span>Sun</span>
            </div>
          </Panel>
          <Panel title="Team leaders">
            <ul className="divide-y divide-border">
              {[
                { name: "P. Kaur", val: "₹42.1 L", pct: 92 },
                { name: "R. Deshpande", val: "₹38.7 L", pct: 84 },
                { name: "A. Rao", val: "₹31.9 L", pct: 78 },
                { name: "V. Iyer", val: "₹28.3 L", pct: 71 },
              ].map((p) => (
                <li key={p.name} className="flex items-center gap-2 px-3 py-2 text-[12.5px]">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/20 text-[10px] font-semibold text-primary">
                    {p.name.split(" ").map((s) => s[0]).join("")}
                  </span>
                  <span className="flex-1 truncate">{p.name}</span>
                  <span className="font-mono text-[11.5px]">{p.val}</span>
                  <Badge tone="success">{p.pct}%</Badge>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Live activity">
            <ul className="divide-y divide-border text-[12px]">
              {[
                { who: "Priya K.", txt: "closed CS-2118 (settled)", at: "just now" },
                { who: "Rohan M.", txt: "approved 3 documents", at: "2m" },
                { who: "System", txt: "backup completed (16 GB)", at: "9m" },
                { who: "Anika R.", txt: "opened new client — Astra Ltd", at: "22m" },
                { who: "Vikas I.", txt: "escalated TCK-1204", at: "45m" },
              ].map((e, i) => (
                <li key={i} className="flex items-start gap-2 px-3 py-2">
                  <Activity className="mt-0.5 h-3 w-3 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <span className="font-semibold">{e.who}</span> <span className="text-muted-foreground">{e.txt}</span>
                  </div>
                  <span className="font-mono text-[10.5px] text-muted-foreground">{e.at}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <Panel title="Cross-team collaboration">
          <div className="grid grid-cols-3 gap-3 p-3">
            {[
              { pod: "M&A Tiger Team", members: ["Priya K", "Rohan M", "Anika R", "Vikas I"], matter: "Northwind × Astra" },
              { pod: "IP Response Unit", members: ["Anika R", "Meera J", "Rahul S"], matter: "Aeon Labs portfolio" },
              { pod: "Regulatory Sweep", members: ["Vikas I", "Suman D", "Priya K"], matter: "SEBI 2026 filings" },
            ].map((p) => (
              <div key={p.pod} className="rounded-md border border-border bg-background p-3">
                <div className="text-[12.5px] font-semibold">{p.pod}</div>
                <div className="mt-0.5 text-[11.5px] text-muted-foreground">{p.matter}</div>
                <div className="mt-2 flex items-center justify-between">
                  <AvatarStack names={p.members} />
                  <Users className="h-3.5 w-3.5 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
