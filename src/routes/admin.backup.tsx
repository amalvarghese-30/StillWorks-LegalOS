import { Database, Download, HardDrive, Play, Shield } from "lucide-react";
import { Badge, Btn, PageHeader, Panel } from "@/components/page";

const SNAPSHOTS = [
  { id: "SN-20260721-0300", type: "Nightly · full",     size: "184.2 GB", when: "Today 03:00",   dur: "12m 41s", where: "S3 ap-south-1", integrity: "verified" },
  { id: "SN-20260720-0300", type: "Nightly · full",     size: "183.8 GB", when: "Yesterday 03:00",dur: "12m 08s", where: "S3 ap-south-1", integrity: "verified" },
  { id: "SN-20260720-1500", type: "Hourly · WAL",       size: "1.2 GB",   when: "Yesterday 15:00",dur: "42s",     where: "NAS Firmshare", integrity: "verified" },
  { id: "SN-20260719-0300", type: "Nightly · full",     size: "182.9 GB", when: "2d ago 03:00",  dur: "12m 22s", where: "S3 ap-south-1", integrity: "verified" },
  { id: "SN-20260714-0300", type: "Weekly · archival",  size: "182.1 GB", when: "1w ago",        dur: "18m 04s", where: "Glacier",       integrity: "verified" },
];

export default function BackupView() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Administration", to: "/administration" }, { label: "Backup & restore" }]}
        title="Backup & restore"
        description="Nightly full · hourly WAL · weekly archival · RPO 15m · RTO 45m"
        actions={
          <>
            <Btn variant="default"><Shield className="h-3.5 w-3.5" />Verify integrity</Btn>
            <Btn variant="primary"><Play className="h-3.5 w-3.5" />Run backup now</Btn>
          </>
        }
      />

      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        <div className="col-span-8 flex flex-col gap-4">
          <Panel title="Restore points">
            <table className="w-full text-[13px]">
              <thead className="bg-surface-2 text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 text-left font-semibold">Snapshot</th>
                  <th className="px-3 py-2 text-left font-semibold">Type</th>
                  <th className="px-3 py-2 text-right font-semibold">Size</th>
                  <th className="px-3 py-2 text-left font-semibold">When</th>
                  <th className="px-3 py-2 text-right font-semibold">Duration</th>
                  <th className="px-3 py-2 text-left font-semibold">Location</th>
                  <th className="px-3 py-2 text-left font-semibold">Integrity</th>
                  <th className="px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {SNAPSHOTS.map((s) => (
                  <tr key={s.id} className="hover:bg-surface">
                    <td className="px-3 py-2 font-mono text-[11.5px]">{s.id}</td>
                    <td className="px-3 py-2 text-muted-foreground">{s.type}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums">{s.size}</td>
                    <td className="px-3 py-2 text-muted-foreground">{s.when}</td>
                    <td className="px-3 py-2 text-right font-mono tabular-nums text-muted-foreground">{s.dur}</td>
                    <td className="px-3 py-2 text-muted-foreground">{s.where}</td>
                    <td className="px-3 py-2"><Badge tone="success">{s.integrity}</Badge></td>
                    <td className="px-3 py-2 text-right">
                      <div className="flex justify-end gap-1">
                        <Btn variant="ghost" size="sm"><Download className="h-3.5 w-3.5" /></Btn>
                        <Btn variant="default" size="sm">Restore</Btn>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>

          <Panel title="Retention policy">
            <div className="grid grid-cols-4 gap-px bg-border">
              <Kpi label="Hourly (WAL)" value="24 hrs" />
              <Kpi label="Nightly (full)" value="30 days" />
              <Kpi label="Weekly (archival)" value="52 weeks" />
              <Kpi label="Yearly (compliance)" value="7 years" />
            </div>
          </Panel>
        </div>

        <aside className="col-span-4 flex flex-col gap-4">
          <Panel title="Storage">
            <div className="p-3">
              <div className="mb-2 flex items-center justify-between text-[12.5px]">
                <span className="flex items-center gap-1.5 font-medium"><Database className="h-3.5 w-3.5" />Primary DB</span>
                <span className="font-mono tabular-nums text-muted-foreground">124 / 500 GB</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-primary" style={{ width: "25%" }} /></div>

              <div className="mt-4 mb-2 flex items-center justify-between text-[12.5px]">
                <span className="flex items-center gap-1.5 font-medium"><HardDrive className="h-3.5 w-3.5" />Object storage</span>
                <span className="font-mono tabular-nums text-muted-foreground">1.2 / 5 TB</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-surface-2"><div className="h-full bg-primary" style={{ width: "24%" }} /></div>
            </div>
          </Panel>

          <Panel title="Disaster recovery">
            <div className="space-y-2 p-3 text-[12.5px]">
              <Row label="RPO (recovery point)" value="15 minutes" />
              <Row label="RTO (recovery time)"  value="45 minutes" />
              <Row label="Cross-region replica" value="ap-south-2 · warm" />
              <Row label="Last DR drill"        value="Passed · 14 Jun 2026" />
              <Row label="Encryption"           value="AES-256 · per-firm KMS" />
            </div>
          </Panel>
        </aside>
      </div>
    </div>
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
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
