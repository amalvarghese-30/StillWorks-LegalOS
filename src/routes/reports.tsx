import { CalendarDays, Download, Filter } from "lucide-react";
import { Badge, Btn, PageHeader, Panel, Tabs } from "@/components/page";

const MONTHS = ["Feb", "Mar", "Apr", "May", "Jun", "Jul"];
const BILLABLE = [142, 168, 155, 192, 214, 198];
const NONBILL = [42, 38, 51, 44, 38, 41];

const PRACTICE = [
  { name: "Litigation", pct: 38, hours: 812 },
  { name: "Corporate", pct: 26, hours: 556 },
  { name: "IP", pct: 14, hours: 298 },
  { name: "Real Estate", pct: 12, hours: 258 },
  { name: "Criminal", pct: 6, hours: 128 },
  { name: "Other", pct: 4, hours: 84 },
];

const CLIENTS = [
  { name: "Northwind Trading Co.", billed: "₹28.4L", collected: "₹22.1L", wip: "₹6.3L", realization: "94%" },
  { name: "Aeon Labs Pvt Ltd", billed: "₹22.0L", collected: "₹18.6L", wip: "₹3.4L", realization: "91%" },
  { name: "Meridian Holdings", billed: "₹14.8L", collected: "₹9.2L", wip: "₹5.6L", realization: "88%" },
  { name: "Halcyon Estates", billed: "₹8.4L", collected: "₹7.9L", wip: "₹0.5L", realization: "96%" },
  { name: "Zenith Motors", billed: "₹6.1L", collected: "₹5.8L", wip: "₹0.3L", realization: "97%" },
];

export default function Reports() {
  const maxBar = Math.max(...BILLABLE.map((b, i) => b + NONBILL[i]));
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Insights" }, { label: "Reports" }]}
        title="Reports"
        description="Financial year 2026–27 · Firm-wide performance"
        actions={
          <>
            <Btn variant="default"><CalendarDays className="h-3.5 w-3.5" />FY 2026–27</Btn>
            <Btn variant="default"><Filter className="h-3.5 w-3.5" />Filters</Btn>
            <Btn variant="primary"><Download className="h-3.5 w-3.5" />Export</Btn>
          </>
        }
        tabs={
          <Tabs
            active="overview"
            items={[
              { key: "overview", label: "Overview" },
              { key: "billing", label: "Billing & collections" },
              { key: "utilisation", label: "Utilisation" },
              { key: "matter", label: "Matter performance" },
              { key: "custom", label: "Custom" },
            ]}
          />
        }
      />

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        {/* KPI row */}
        <div className="col-span-12 grid grid-cols-4 gap-3">
          <MetricCard label="Total billed" value="₹1.86 Cr" delta="+12.4%" tone="up" />
          <MetricCard label="Collected" value="₹1.42 Cr" delta="+8.1%" tone="up" />
          <MetricCard label="Utilisation" value="78%" delta="+3 pts" tone="up" />
          <MetricCard label="Avg. realization" value="91.4%" delta="-1.2 pts" tone="down" />
        </div>

        {/* Bar chart */}
        <Panel className="col-span-8" title="Hours by month · billable vs non-billable">
          <div className="p-4">
            <div className="flex h-[220px] items-end gap-4">
              {MONTHS.map((m, i) => (
                <div key={m} className="flex flex-1 flex-col items-center gap-1.5">
                  <div className="flex h-full w-full flex-col justify-end">
                    <div
                      className="w-full rounded-t-sm bg-primary/25"
                      style={{ height: `${(NONBILL[i] / maxBar) * 100}%` }}
                    />
                    <div
                      className="w-full bg-primary"
                      style={{ height: `${(BILLABLE[i] / maxBar) * 100}%` }}
                    />
                  </div>
                  <div className="text-[11px] font-medium text-muted-foreground">{m}</div>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center gap-4 border-t border-border pt-3 text-[11.5px] text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-primary" />Billable</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-sm bg-primary/25" />Non-billable</span>
              <span className="ml-auto">Source: Time & billing · updated 2h ago</span>
            </div>
          </div>
        </Panel>

        {/* Practice mix */}
        <Panel className="col-span-4" title="Hours by practice area">
          <div className="p-3">
            {PRACTICE.map((p, i) => (
              <div key={p.name} className="mb-2.5 last:mb-0">
                <div className="mb-1 flex items-baseline justify-between text-[12.5px]">
                  <span>{p.name}</span>
                  <span className="font-mono text-muted-foreground">{p.hours}h · {p.pct}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div
                    className="h-full"
                    style={{
                      width: `${p.pct * 2.5}%`,
                      background: `var(--chart-${(i % 5) + 1})`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        {/* Top clients */}
        <Panel className="col-span-12" title="Top clients · trailing 6 months">
          <table className="w-full text-[13px]">
            <thead className="text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
              <tr>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Client</th>
                <th className="border-b border-border px-3 py-2 text-right font-semibold">Billed</th>
                <th className="border-b border-border px-3 py-2 text-right font-semibold">Collected</th>
                <th className="border-b border-border px-3 py-2 text-right font-semibold">WIP</th>
                <th className="border-b border-border px-3 py-2 text-right font-semibold">Realization</th>
                <th className="border-b border-border px-3 py-2 text-left font-semibold">Health</th>
              </tr>
            </thead>
            <tbody>
              {CLIENTS.map((c) => (
                <tr key={c.name} className="hover:bg-surface">
                  <td className="border-b border-border/60 px-3 py-2 font-medium">{c.name}</td>
                  <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums">{c.billed}</td>
                  <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums">{c.collected}</td>
                  <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums">{c.wip}</td>
                  <td className="border-b border-border/60 px-3 py-2 text-right font-mono tabular-nums">{c.realization}</td>
                  <td className="border-b border-border/60 px-3 py-2">
                    <Badge tone={parseInt(c.realization) >= 93 ? "success" : parseInt(c.realization) >= 88 ? "warning" : "danger"}>
                      {parseInt(c.realization) >= 93 ? "Healthy" : "Monitor"}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}

function MetricCard({ label, value, delta, tone }: { label: string; value: string; delta: string; tone: "up" | "down" }) {
  return (
    <div className="surface-panel p-4">
      <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{label}</div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="text-[26px] font-semibold tracking-tight tabular-nums">{value}</span>
        <span className={`text-[12px] font-medium ${tone === "up" ? "text-success" : "text-destructive"}`}>{delta}</span>
      </div>
      <div className="mt-3 flex h-8 items-end gap-0.5">
        {[3, 5, 4, 6, 5, 7, 6, 8, 7, 9, 8, 10].map((h, i) => (
          <div
            key={i}
            className={`w-full rounded-sm ${tone === "up" ? "bg-primary/60" : "bg-destructive/60"}`}
            style={{ height: `${h * 8}%` }}
          />
        ))}
      </div>
    </div>
  );
}
