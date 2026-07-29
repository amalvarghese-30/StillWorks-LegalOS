import { Activity, CheckCircle2, RefreshCw } from "lucide-react";
import { Badge, Btn, PageHeader, Panel } from "@/components/page";

const SERVICES = [
  { name: "Web · TanStack Start",    status: "Operational", p95: "142ms", err: "0.02%", uptime: "99.99%" },
  { name: "API · GraphQL Gateway",   status: "Operational", p95: "88ms",  err: "0.04%", uptime: "99.98%" },
  { name: "Postgres primary",        status: "Operational", p95: "3.1ms", err: "0.00%", uptime: "99.99%" },
  { name: "Postgres replica",        status: "Operational", p95: "3.4ms", err: "0.00%", uptime: "99.99%" },
  { name: "Redis · sessions",        status: "Operational", p95: "0.9ms", err: "0.00%", uptime: "99.99%" },
  { name: "Object storage (S3)",     status: "Degraded",    p95: "610ms", err: "1.14%", uptime: "99.72%" },
  { name: "Search · OpenSearch",     status: "Operational", p95: "72ms",  err: "0.11%", uptime: "99.94%" },
  { name: "Realtime · Socket.IO",    status: "Operational", p95: "38ms",  err: "0.06%", uptime: "99.97%" },
  { name: "Background jobs (BullMQ)",status: "Operational", p95: "—",     err: "0.00%", uptime: "99.99%" },
  { name: "Email delivery",          status: "Operational", p95: "1.2s",  err: "0.20%", uptime: "99.93%" },
];

function tone(s: string) {
  return s === "Operational" ? "success" : s === "Degraded" ? "warning" : "danger";
}

export default function HealthView() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Administration", to: "/administration" }, { label: "System health" }]}
        title="System health"
        description="10 services · 9 operational · 1 degraded · region ap-south-1"
        actions={<Btn variant="default"><RefreshCw className="h-3.5 w-3.5" />Refresh</Btn>}
      />

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        <Panel className="col-span-8" title="Services">
          <table className="w-full text-[13px]">
            <thead className="bg-surface-2 text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left font-semibold">Service</th>
                <th className="px-3 py-2 text-left font-semibold">Status</th>
                <th className="px-3 py-2 text-right font-semibold">p95 latency</th>
                <th className="px-3 py-2 text-right font-semibold">Error rate</th>
                <th className="px-3 py-2 text-right font-semibold">30d uptime</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {SERVICES.map((s) => (
                <tr key={s.name} className="hover:bg-surface">
                  <td className="px-3 py-2 font-medium">{s.name}</td>
                  <td className="px-3 py-2"><Badge tone={tone(s.status) as any}>{s.status}</Badge></td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{s.p95}</td>
                  <td className={`px-3 py-2 text-right font-mono tabular-nums ${parseFloat(s.err) > 1 ? "text-warning" : "text-muted-foreground"}`}>{s.err}</td>
                  <td className="px-3 py-2 text-right font-mono tabular-nums">{s.uptime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>

        <aside className="col-span-4 flex flex-col gap-4">
          <Panel title="Overall">
            <div className="grid grid-cols-2 gap-px bg-border">
              <Kpi label="Availability · 30d"  value="99.94%" tone="success" />
              <Kpi label="Incidents · 30d"     value="1" />
              <Kpi label="Active sessions"     value="128" />
              <Kpi label="Requests / min"      value="4,214" />
            </div>
          </Panel>

          <Panel title="Recent incidents">
            <ul className="divide-y divide-border text-[12.5px]">
              <li className="px-3 py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium">S3 elevated latency</span>
                  <Badge tone="warning">Ongoing</Badge>
                </div>
                <div className="mt-0.5 text-[11.5px] text-muted-foreground">Started 14:12 IST · impacts document uploads</div>
              </li>
              <li className="px-3 py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Email queue backlog</span>
                  <Badge tone="success">Resolved</Badge>
                </div>
                <div className="mt-0.5 text-[11.5px] text-muted-foreground">18 Jul · 42 min · fully delivered</div>
              </li>
              <li className="px-3 py-2.5">
                <div className="flex items-center justify-between">
                  <span className="font-medium">Scheduled maintenance</span>
                  <Badge tone="success">Completed</Badge>
                </div>
                <div className="mt-0.5 text-[11.5px] text-muted-foreground">15 Jul · Postgres minor upgrade</div>
              </li>
            </ul>
          </Panel>

          <Panel title="Job queues">
            <div className="space-y-2.5 p-3">
              <Q label="Document indexing"  running={4}  waiting={12} />
              <Q label="Email delivery"     running={2}  waiting={0}  />
              <Q label="OCR processing"     running={1}  waiting={8}  />
              <Q label="Audit ingest"       running={6}  waiting={0}  />
            </div>
          </Panel>
        </aside>
      </div>
    </div>
  );
}

function Kpi({ label, value, tone }: { label: string; value: string; tone?: "success" }) {
  return (
    <div className="bg-surface px-3 py-3">
      <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{label}</div>
      <div className={`mt-1 text-[18px] font-semibold tabular-nums ${tone === "success" ? "text-success" : ""}`}>{value}</div>
    </div>
  );
}
function Q({ label, running, waiting }: { label: string; running: number; waiting: number }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[12px]">
        <span className="font-medium">{label}</span>
        <span className="font-mono text-muted-foreground">{running} running · {waiting} waiting</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full bg-primary" style={{ width: `${Math.min(100, (running / (running + waiting || 1)) * 100)}%` }} />
      </div>
    </div>
  );
}
