import { Sparkles, Zap, Wrench, ShieldCheck, Rocket, MapPin, ChevronRight, Bell } from "lucide-react";
import { PageHeader, Panel, Badge, Btn } from "@/components/page";
import { LiveBadge } from "@/components/collab";

const ENTRIES = [
  {
    version: "v3.5.0", date: "2026-07-21", tag: "release", author: "Platform team",
    highlights: [
      { icon: Sparkles,   title: "Realtime collaboration everywhere",  body: "Presence avatars, record locking, live cursors, and last-updated stamps on every major entity." },
      { icon: Zap,        title: "Slack-style notification toaster",   body: "Slide-in realtime feed with grouping, dismiss, and deep-link into origin." },
      { icon: ShieldCheck,title: "Global status footer",               body: "Environment, service health, online users, server time — always visible." },
      { icon: Rocket,     title: "AI Workspace (beta)",                body: "Grounded copilots for drafting, discovery, and precedent search." },
      { icon: Wrench,     title: "Workflow builder (beta)",            body: "Compose auditable automations for onboarding, hearings, and billing." },
    ],
  },
  { version: "v3.4.0", date: "2026-07-14", tag: "release", author: "Platform team", highlights: [
    { icon: Sparkles, title: "Workspace tabs & dockable panels", body: "Browser-style tabs, resizable side dock for Chat/Timeline/Preview, per-user persistence." },
    { icon: ShieldCheck, title: "RBAC engine", body: "9 role presets, permission-aware UI with `<Can>` and `<PermissionButton>` wrappers, role simulator." },
    { icon: Zap, title: "Approvals kanban", body: "Drag-and-drop board with SLA badges, WIP limits, undoable moves." },
    { icon: Wrench, title: "Wizard framework", body: "Multi-step flows for new Case / Client / Employee with draft autosave." },
  ]},
  { version: "v3.3.0", date: "2026-07-02", tag: "release", author: "Platform team", highlights: [
    { icon: Sparkles, title: "Storage explorer", body: "NAS-inspired tree with capacity meters and upload workflows." },
    { icon: Sparkles, title: "Activity feed", body: "GitHub-style unified stream with mentions & attachments." },
  ]},
  { version: "v3.2.4", date: "2026-06-24", tag: "patch", author: "Platform team", highlights: [
    { icon: Wrench, title: "Audit hash verification UI", body: "Inline integrity indicators on immutable log rows." },
    { icon: Wrench, title: "Command palette perf", body: "Result rendering ~3× faster on large workspaces." },
  ]},
];

const ROADMAP = [
  { phase: "Now — Q3 2026", items: ["AI workspace GA", "Workflow marketplace", "Native mobile companion (iOS/Android)"] },
  { phase: "Next — Q4 2026", items: ["Court-filing integrations (e-filing India)", "Automated OCR & smart redactions", "Client portal (Client Cabinet 2.0)"] },
  { phase: "Later — 2027", items: ["Multi-firm federation", "AI compliance officer", "Voice-first hearing notes"] },
];

const ROLLOUT = [
  { env: "Production",  version: "v3.5.0", state: "Rolled out",  pct: 100 },
  { env: "EU cluster",  version: "v3.5.0", state: "Rolling out", pct: 62  },
  { env: "APAC canary", version: "v3.6.0-rc.1", state: "Canary", pct: 8 },
  { env: "Sandbox",     version: "v3.6.0-rc.1", state: "Nightly", pct: 100 },
];

export default function ReleaseCenterPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Release Center"
        description="Everything shipping, everything planned, and how it's rolling out across environments."
        breadcrumbs={[{ label: "Help" }, { label: "Release Center" }]}
        meta={<LiveBadge label="LIVE" />}
        actions={<><Btn variant="default"><Bell className="h-3 w-3" />Subscribe</Btn><Btn variant="primary">What's new</Btn></>}
      />
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        <div className="col-span-8 space-y-4">
          {ENTRIES.map((e) => (
            <Panel key={e.version}>
              <div className="flex items-center gap-3 border-b border-border px-4 py-3">
                <span className="font-mono text-[13px] font-semibold">{e.version}</span>
                <Badge tone={e.tag === "release" ? "primary" : "info"}>{e.tag}</Badge>
                <span className="text-[11.5px] text-muted-foreground">by {e.author}</span>
                <span className="ml-auto font-mono text-[11.5px] text-muted-foreground">{e.date}</span>
              </div>
              <ul className="divide-y divide-border">
                {e.highlights.map((h, i) => {
                  const Icon = h.icon;
                  return (
                    <li key={i} className="flex items-start gap-3 px-4 py-3">
                      <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
                        <Icon className="h-3.5 w-3.5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="text-[13px] font-semibold">{h.title}</div>
                        <div className="mt-0.5 text-[12.5px] text-muted-foreground">{h.body}</div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </li>
                  );
                })}
              </ul>
            </Panel>
          ))}
        </div>

        <aside className="col-span-4 space-y-4">
          <Panel title="Rollout status">
            <ul className="divide-y divide-border">
              {ROLLOUT.map((r) => (
                <li key={r.env} className="px-3 py-2.5">
                  <div className="flex items-center justify-between text-[12.5px]">
                    <span className="font-semibold">{r.env}</span>
                    <span className="font-mono text-[11px] text-muted-foreground">{r.version}</span>
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-2">
                      <div className="h-full bg-primary" style={{ width: `${r.pct}%` }} />
                    </div>
                    <span className="w-20 text-right text-[11px] text-muted-foreground">{r.state}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Roadmap">
            <ul className="divide-y divide-border">
              {ROADMAP.map((r) => (
                <li key={r.phase} className="px-3 py-3">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    <MapPin className="h-3 w-3" /> {r.phase}
                  </div>
                  <ul className="mt-2 space-y-1.5">
                    {r.items.map((it) => (
                      <li key={it} className="flex items-start gap-2 text-[12.5px]">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/70" />
                        <span>{it}</span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>
      </div>
    </div>
  );
}
