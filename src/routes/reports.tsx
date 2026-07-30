import { CalendarDays, Download, Filter, TrendingUp, TrendingDown, DollarSign, Briefcase, Clock } from "lucide-react";
import { Badge, Btn, PageHeader, Panel, Tabs } from "@/components/page";
import { useState } from "react";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BILLABLE = [142, 168, 155, 192, 214, 198, 184, 210, 198, 182, 196, 204];
const NONBILL = [42, 38, 51, 44, 38, 41, 36, 44, 38, 35, 42, 38];

const PRACTICE = [
  { name: "Litigation", pct: 38, hours: 812, color: "#2563eb" },
  { name: "Corporate", pct: 26, hours: 556, color: "#16a34a" },
  { name: "IP", pct: 14, hours: 298, color: "#8b5cf6" },
  { name: "Real Estate", pct: 12, hours: 258, color: "#d97706" },
  { name: "Criminal", pct: 6, hours: 128, color: "#dc2626" },
  { name: "Other", pct: 4, hours: 84, color: "#6b7280" },
];

const CLIENTS = [
  { name: "Northwind Trading Co.", billed: "₹28.4L", collected: "₹22.1L", wip: "₹6.3L", realization: "94%", health: "success" },
  { name: "Aeon Labs Pvt Ltd", billed: "₹22.0L", collected: "₹18.6L", wip: "₹3.4L", realization: "91%", health: "success" },
  { name: "Meridian Holdings", billed: "₹14.8L", collected: "₹9.2L", wip: "₹5.6L", realization: "88%", health: "warning" },
  { name: "Halcyon Estates", billed: "₹8.4L", collected: "₹7.9L", wip: "₹0.5L", realization: "96%", health: "success" },
  { name: "Zenith Motors", billed: "₹6.1L", collected: "₹5.8L", wip: "₹0.3L", realization: "97%", health: "success" },
];

export default function Reports() {
  const [timeRange, setTimeRange] = useState<"week" | "month" | "quarter" | "year">("month");
  const maxBar = Math.max(...BILLABLE.map((b, i) => b + NONBILL[i]));

  return (
    <div className="flex h-full flex-col bg-[#F8FAFC]">
      <PageHeader
        breadcrumbs={[{ label: "Insights" }, { label: "Reports" }]}
        title="Financial Reports"
        description="FY 2026-27 · Firm-wide performance · Updated 2 hours ago"
        actions={
          <div className="flex items-center gap-2 flex-wrap">
            <div className="flex rounded-md border border-border bg-surface p-0.5">
              {(["week", "month", "quarter", "year"] as const).map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range)}
                  className={`px-3 py-1 text-[12px] font-medium rounded transition-colors ${timeRange === range
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground"
                    }`}
                >
                  {range.charAt(0).toUpperCase() + range.slice(1)}
                </button>
              ))}
            </div>
            <Btn variant="default" size="sm">
              <Filter className="h-3.5 w-3.5" />
              Filters
            </Btn>
            <Btn variant="primary" size="sm">
              <Download className="h-3.5 w-3.5" />
              Export
            </Btn>
          </div>
        }
        tabs={
          <Tabs
            active="overview"
            items={[
              { key: "overview", label: "Overview" },
              { key: "billing", label: "Billing & Collections" },
              { key: "utilisation", label: "Utilisation" },
              { key: "matter", label: "Matter Performance" },
              { key: "custom", label: "Custom Report" },
            ]}
          />
        }
      />

      <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-6">
        {/* KPI Cards - Responsive Grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
          <MetricCard
            label="Revenue"
            value="₹1.86Cr"
            change="+12.4%"
            trend="up"
            icon={DollarSign}
            subtitle="Last 30 days"
          />
          <MetricCard
            label="Collected"
            value="₹1.42Cr"
            change="+8.1%"
            trend="up"
            icon={TrendingUp}
            subtitle="76.3% collection rate"
          />
          <MetricCard
            label="Pending"
            value="₹44.0L"
            change="-4.2%"
            trend="down"
            icon={Clock}
            subtitle="12 invoices overdue"
          />
          <MetricCard
            label="Active Cases"
            value="384"
            change="+12"
            trend="up"
            icon={Briefcase}
            subtitle="28 new this month"
          />
        </div>

        {/* Charts Row - Full Width */}
        <div className="grid grid-cols-1 gap-6 mb-6 lg:grid-cols-12">
          {/* Revenue Trend - 8 columns on large screens, full width on small */}
          <div className="lg:col-span-8">
            <Panel title="Revenue Trend">
              <div className="p-3 md:p-4">
                <div className="flex h-[180px] md:h-[220px] lg:h-[240px] items-end gap-1 md:gap-2 lg:gap-3">
                  {MONTHS.map((m, i) => (
                    <div key={m} className="flex-1 flex flex-col items-center gap-1.5">
                      <div className="flex w-full flex-col justify-end h-[140px] md:h-[180px] lg:h-[200px]">
                        <div
                          className="w-full rounded-t-sm bg-primary/25 transition-all hover:bg-primary/35"
                          style={{ height: `${(NONBILL[i] / maxBar) * 100}%` }}
                        />
                        <div
                          className="w-full bg-primary transition-all hover:bg-primary/80"
                          style={{ height: `${(BILLABLE[i] / maxBar) * 100}%` }}
                        />
                      </div>
                      <div className="text-[10px] md:text-[11px] font-medium text-muted-foreground">{m}</div>
                    </div>
                  ))}
                </div>
                <div className="mt-3 md:mt-4 flex flex-wrap items-center gap-3 md:gap-6 border-t border-border pt-3 md:pt-4 text-[11px] md:text-[12px] text-muted-foreground">
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-primary" />
                    Billable
                  </span>
                  <span className="flex items-center gap-2">
                    <span className="h-3 w-3 rounded-sm bg-primary/25" />
                    Non-billable
                  </span>
                  <span className="ml-auto font-medium text-foreground">
                    Total: {(BILLABLE.reduce((a, b) => a + b, 0) + NONBILL.reduce((a, b) => a + b, 0)).toLocaleString()}h
                  </span>
                </div>
              </div>
            </Panel>
          </div>

          {/* Practice Distribution - 4 columns on large screens, full width on small */}
          <div className="lg:col-span-4">
            <Panel title="Practice Areas">
              <div className="p-3 md:p-4">
                {PRACTICE.map((p, i) => (
                  <div key={p.name} className="mb-2 md:mb-3 last:mb-0">
                    <div className="flex items-center justify-between text-[12px] md:text-[13px] mb-1">
                      <span className="font-medium">{p.name}</span>
                      <span className="text-muted-foreground">{p.pct}%</span>
                    </div>
                    <div className="h-1.5 md:h-2 overflow-hidden rounded-full bg-surface-2">
                      <div
                        className="h-full rounded-full transition-all hover:opacity-80"
                        style={{ width: `${p.pct * 2.5}%`, backgroundColor: p.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        </div>

        {/* Bottom Row - Billable Hours and Collections */}
        <div className="grid grid-cols-1 gap-6 mb-6 lg:grid-cols-2">
          {/* Billable Hours */}
          <Panel title="Billable Hours">
            <div className="p-3 md:p-4">
              <div className="flex items-end h-[140px] md:h-[160px] lg:h-[180px] gap-1">
                {BILLABLE.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 min-w-[6px] md:min-w-[8px] rounded-sm bg-primary/60 transition-all hover:bg-primary"
                    style={{ height: `${(h / Math.max(...BILLABLE)) * 100}%` }}
                    title={`${MONTHS[i]}: ${h}h`}
                  />
                ))}
              </div>
              <div className="mt-2 md:mt-3 flex justify-between text-[10px] md:text-[11px] text-muted-foreground">
                {MONTHS.filter((_, i) => i % 2 === 0).map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>
          </Panel>

          {/* Collections */}
          <Panel title="Collections">
            <div className="p-3 md:p-4">
              <div className="flex items-end h-[140px] md:h-[160px] lg:h-[180px] gap-1">
                {BILLABLE.map((h, i) => (
                  <div
                    key={i}
                    className="flex-1 min-w-[6px] md:min-w-[8px] rounded-sm bg-green-400/60 transition-all hover:bg-green-500"
                    style={{ height: `${(h * 0.75 / Math.max(...BILLABLE)) * 100}%` }}
                    title={`${MONTHS[i]}: ${(h * 0.75).toFixed(0)}h`}
                  />
                ))}
              </div>
              <div className="mt-2 md:mt-3 flex justify-between text-[10px] md:text-[11px] text-muted-foreground">
                {MONTHS.filter((_, i) => i % 2 === 0).map((m) => (
                  <span key={m}>{m}</span>
                ))}
              </div>
            </div>
          </Panel>
        </div>

        {/* Top Clients Table */}
        <div>
          <Panel title="Top Clients · Trailing 6 Months">
            <div className="overflow-x-auto">
              <table className="w-full text-[12px] md:text-[13px]">
                <thead className="bg-surface-2/60 text-[10px] md:text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
                  <tr>
                    <th className="border-b border-border px-3 md:px-4 py-2 md:py-3 text-left font-semibold">Client</th>
                    <th className="border-b border-border px-3 md:px-4 py-2 md:py-3 text-right font-semibold">Billed</th>
                    <th className="border-b border-border px-3 md:px-4 py-2 md:py-3 text-right font-semibold">Collected</th>
                    <th className="border-b border-border px-3 md:px-4 py-2 md:py-3 text-right font-semibold">WIP</th>
                    <th className="border-b border-border px-3 md:px-4 py-2 md:py-3 text-right font-semibold">Realization</th>
                    <th className="border-b border-border px-3 md:px-4 py-2 md:py-3 text-left font-semibold">Health</th>
                    <th className="border-b border-border px-3 md:px-4 py-2 md:py-3 text-right font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {CLIENTS.map((c) => (
                    <tr key={c.name} className="hover:bg-surface transition-colors">
                      <td className="px-3 md:px-4 py-2 md:py-3 font-medium">{c.name}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-right font-mono tabular-nums">{c.billed}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-right font-mono tabular-nums text-success">{c.collected}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-right font-mono tabular-nums text-warning">{c.wip}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-right font-mono tabular-nums">{c.realization}</td>
                      <td className="px-3 md:px-4 py-2 md:py-3">
                        <Badge tone={c.health === "success" ? "success" : "warning"}>
                          {c.health === "success" ? "Healthy" : "Monitor"}
                        </Badge>
                      </td>
                      <td className="px-3 md:px-4 py-2 md:py-3 text-right">
                        <Btn variant="ghost" size="sm">View</Btn>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex flex-col sm:flex-row items-center justify-between gap-2 border-t border-border px-3 md:px-4 py-2 md:py-3 text-[11px] md:text-[12px] text-muted-foreground">
              <span>Showing 5 of 42 clients</span>
              <div className="flex items-center gap-1">
                <Btn variant="ghost" size="sm">Previous</Btn>
                <Btn variant="default" size="sm">1</Btn>
                <Btn variant="ghost" size="sm">2</Btn>
                <Btn variant="ghost" size="sm">3</Btn>
                <Btn variant="ghost" size="sm">Next</Btn>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

// KPI Metric Card Component
function MetricCard({
  label,
  value,
  change,
  trend,
  icon: Icon,
  subtitle,
}: {
  label: string;
  value: string;
  change: string;
  trend: "up" | "down";
  icon: any;
  subtitle?: string;
}) {
  const isUp = trend === "up";
  return (
    <div className="bg-white rounded-xl border border-border p-4 md:p-5 shadow-sm hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[10px] md:text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
            {label}
          </div>
          <div className="mt-1.5 text-[20px] md:text-[24px] font-bold text-foreground tracking-tight">
            {value}
          </div>
          {subtitle && (
            <div className="mt-1 text-[11px] md:text-[12px] text-muted-foreground">{subtitle}</div>
          )}
        </div>
        <div className={`rounded-lg p-2 md:p-2.5 ${isUp ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
          }`}>
          <Icon className="h-4 w-4 md:h-5 md:w-5" />
        </div>
      </div>
      <div className="mt-2 md:mt-3 flex items-center gap-1.5">
        <span className={`text-[12px] md:text-[13px] font-semibold ${isUp ? "text-success" : "text-destructive"}`}>
          {change}
        </span>
        <span className="text-[11px] md:text-[12px] text-muted-foreground">vs previous period</span>
      </div>
    </div>
  );
}