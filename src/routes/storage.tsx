import { useState } from "react";
import { PageHeader, Panel, Btn, Badge } from "@/components/page";
import { Breadcrumbs, WorkflowSteps } from "@/components/enterprise";
import {
  Folder,
  FolderOpen,
  FileText,
  ChevronRight,
  HardDrive,
  Upload,
  Search,
  Download,
  History,
} from "lucide-react";

const TREE = [
  { name: "Cases", size: "820 GB", children: ["CS-2041 Kaur v. Meridian", "CS-2118 Aeon Labs — IP", "CS-2205 Northwind vs. State"] },
  { name: "Clients", size: "192 GB", children: ["Aeon Labs Pvt Ltd", "Northwind Trading Co.", "Meridian Holdings"] },
  { name: "Precedents", size: "58 GB" },
  { name: "Templates", size: "12 GB" },
  { name: "Archive", size: "142 GB" },
];

const RECENT = [
  { name: "Motion_to_Dismiss_v4.docx", by: "Anika Rao", at: "12 min ago", size: "312 KB" },
  { name: "Aeon_NDA_final.pdf", by: "Rohan Mehta", at: "1 hr ago", size: "1.2 MB" },
  { name: "Hearing_notes_2026-07-20.docx", by: "Priya Sharma", at: "yesterday", size: "84 KB" },
];

const LARGEST = [
  { name: "CS-2041/exhibits/full_deposition_video.mp4", size: "4.2 GB" },
  { name: "CS-2118/expert_report_appendix.zip", size: "1.8 GB" },
  { name: "Archive/2019/tax_returns_full.zip", size: "1.4 GB" },
];

export default function StoragePage() {
  const [open, setOpen] = useState<Record<string, boolean>>({ Cases: true });
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Storage explorer"
        description="Firm-wide NAS · 1.2 TB used of 5 TB · nightly snapshot at 02:00"
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Storage" }]}
        actions={
          <>
            <Btn variant="outline"><Search className="h-3.5 w-3.5" /> Search files</Btn>
            <Btn variant="primary"><Upload className="h-3.5 w-3.5" /> Upload</Btn>
          </>
        }
      />
      <div className="grid min-h-0 flex-1 gap-4 overflow-hidden p-4 lg:grid-cols-[280px_1fr_320px]">
        <Panel title="Folders">
          <ul className="p-1">
            {TREE.map((t) => {
              const isOpen = !!open[t.name];
              return (
                <li key={t.name}>
                  <button
                    onClick={() => setOpen((s) => ({ ...s, [t.name]: !isOpen }))}
                    className="flex w-full items-center gap-1.5 rounded px-2 py-1.5 text-left text-[12.5px] hover:bg-surface-2"
                  >
                    <ChevronRight className={`h-3 w-3 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                    {isOpen ? <FolderOpen className="h-3.5 w-3.5 text-primary" /> : <Folder className="h-3.5 w-3.5 text-muted-foreground" />}
                    <span className="flex-1">{t.name}</span>
                    <span className="font-mono text-[10.5px] text-muted-foreground">{t.size}</span>
                  </button>
                  {isOpen && t.children && (
                    <ul className="ml-6 border-l border-border">
                      {t.children.map((c) => (
                        <li key={c}>
                          <button className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-left text-[12px] text-muted-foreground hover:bg-surface-2 hover:text-foreground">
                            <Folder className="h-3 w-3" />
                            {c}
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>

        <div className="flex min-h-0 flex-col gap-4 overflow-hidden">
          <Panel title="Usage by category">
            <div className="p-4">
              <div className="flex h-3 overflow-hidden rounded-full bg-surface-2">
                <span className="h-full bg-primary" style={{ width: "42%" }} />
                <span className="h-full bg-info" style={{ width: "18%" }} />
                <span className="h-full bg-success" style={{ width: "12%" }} />
                <span className="h-full bg-warning" style={{ width: "8%" }} />
              </div>
              <ul className="mt-3 grid grid-cols-2 gap-2 text-[12px] md:grid-cols-4">
                {[
                  { l: "Cases", v: "820 GB", c: "bg-primary" },
                  { l: "Clients", v: "192 GB", c: "bg-info" },
                  { l: "Precedents", v: "58 GB", c: "bg-success" },
                  { l: "Archive", v: "142 GB", c: "bg-warning" },
                ].map((u) => (
                  <li key={u.l} className="flex items-center gap-2">
                    <span className={`h-2 w-2 rounded-full ${u.c}`} />
                    <span>{u.l}</span>
                    <span className="ml-auto font-mono text-muted-foreground">{u.v}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Panel>

          <Panel title="Recent uploads">
            <ul className="divide-y divide-border">
              {RECENT.map((r) => (
                <li key={r.name} className="flex items-center gap-3 px-3 py-2.5">
                  <FileText className="h-4 w-4 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-[12.5px] font-medium">{r.name}</div>
                    <div className="text-[11px] text-muted-foreground">{r.by} · {r.at} · {r.size}</div>
                  </div>
                  <button className="rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground" aria-label="Download">
                    <Download className="h-3.5 w-3.5" />
                  </button>
                  <button className="rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground" aria-label="Version history">
                    <History className="h-3.5 w-3.5" />
                  </button>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Largest files">
            <ul className="divide-y divide-border">
              {LARGEST.map((f) => (
                <li key={f.name} className="flex items-center justify-between px-3 py-2.5">
                  <span className="truncate text-[12.5px]">{f.name}</span>
                  <Badge tone="warning">{f.size}</Badge>
                </li>
              ))}
            </ul>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title={<span className="flex items-center gap-1.5"><HardDrive className="h-3.5 w-3.5" /> Capacity</span>}>
            <div className="space-y-3 p-4">
              <Meter label="Total NAS" used={1224} cap={5120} />
              <Meter label="Snapshot pool" used={620} cap={2048} />
              <Meter label="Cold archive" used={142} cap={1024} />
            </div>
          </Panel>
          <Panel title="Upload workflow">
            <div className="p-3">
              <WorkflowSteps steps={["Uploaded", "Review", "Approved", "Versioned", "Archived"]} current={2} />
            </div>
          </Panel>
        </div>
      </div>
      <div className="hidden"><Breadcrumbs items={[]} /></div>
    </div>
  );
}

function Meter({ label, used, cap }: { label: string; used: number; cap: number }) {
  const pct = Math.round((used / cap) * 100);
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[12px]">
        <span>{label}</span>
        <span className="font-mono text-muted-foreground">{used} / {cap} GB</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
