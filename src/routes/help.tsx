import { PageHeader, Panel, Btn, Badge } from "@/components/page";
import { SHORTCUTS, EmptyState } from "@/components/enterprise";
import { BookOpen, LifeBuoy, Keyboard, Sparkles, MessageCircle, ExternalLink } from "lucide-react";

export default function HelpCenter() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Help center"
        description="Documentation, keyboard shortcuts, release notes and support."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "Help center" }]}
        meta={<Badge tone="neutral">v2.4.0</Badge>}
        actions={
          <>
            <Btn variant="outline"><MessageCircle className="h-3.5 w-3.5" /> Contact support</Btn>
            <Btn variant="primary"><ExternalLink className="h-3.5 w-3.5" /> Open docs</Btn>
          </>
        }
      />
      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Panel title="Documentation">
            <ul className="divide-y divide-border">
              {[
                { title: "Getting started with cases", desc: "Set up matters, parties and hearings.", cat: "Guides" },
                { title: "Managing document versions", desc: "Track revisions, compare, and restore.", cat: "Guides" },
                { title: "Role & permission model", desc: "Understand the 8-role matrix.", cat: "Admin" },
                { title: "Audit log & compliance", desc: "Read the immutable event trail.", cat: "Compliance" },
                { title: "SLA & ticket workflow", desc: "Approvals, escalation, and closure.", cat: "Operations" },
              ].map((d) => (
                <li key={d.title} className="flex items-center gap-3 px-3 py-3">
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <div className="text-[13px] font-medium text-foreground">{d.title}</div>
                    <div className="text-[12px] text-muted-foreground">{d.desc}</div>
                  </div>
                  <Badge tone="neutral">{d.cat}</Badge>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Frequently asked questions">
            <div className="divide-y divide-border">
              {[
                ["How do I reset a colleague's password?", "Only administrators can reset passwords from Admin > Employees. Users can also reset via the sign-in screen."],
                ["Where are documents physically stored?", "On the firm's on-premises NAS with off-site nightly snapshots. See Admin > Backup for retention."],
                ["Can I delete an audit event?", "No. The audit log is append-only and cryptographically verified."],
                ["How do I export cases to CSV?", "Open Cases, select rows, and use Bulk actions → Export."],
              ].map(([q, a]) => (
                <details key={q} className="group px-3 py-3">
                  <summary className="cursor-pointer list-none text-[13px] font-medium text-foreground">
                    {q}
                  </summary>
                  <p className="mt-2 text-[12.5px] leading-relaxed text-muted-foreground">{a}</p>
                </details>
              ))}
            </div>
          </Panel>

          <Panel title="Release notes">
            <ol className="divide-y divide-border">
              {[
                { v: "2.4.0", d: "Jul 21, 2026", body: "Command palette, filter builder, saved views." },
                { v: "2.3.1", d: "Jul 09, 2026", body: "Permission matrix, audit hash verification." },
                { v: "2.3.0", d: "Jun 24, 2026", body: "Employee profiles, workload visualization, teams." },
              ].map((r) => (
                <li key={r.v} className="px-3 py-3">
                  <div className="flex items-center gap-2 text-[12.5px]">
                    <Badge tone="primary">v{r.v}</Badge>
                    <span className="font-mono text-muted-foreground">{r.d}</span>
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-muted-foreground">{r.body}</p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="space-y-4">
          <Panel title={<span className="flex items-center gap-1.5"><Keyboard className="h-3.5 w-3.5" /> Keyboard shortcuts</span>}>
            <div className="space-y-4 p-3">
              {SHORTCUTS.map((s) => (
                <div key={s.section}>
                  <div className="mb-1.5 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                    {s.section}
                  </div>
                  <ul className="space-y-1">
                    {s.items.map((it) => (
                      <li key={it.label} className="flex items-center justify-between text-[12px]">
                        <span>{it.label}</span>
                        <span className="flex items-center gap-1">
                          {it.keys.map((k) => (
                            <kbd key={k} className="kbd">{k}</kbd>
                          ))}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title={<span className="flex items-center gap-1.5"><LifeBuoy className="h-3.5 w-3.5" /> Support</span>}>
            <div className="space-y-3 p-3 text-[12.5px]">
              <div>
                <div className="text-muted-foreground">Enterprise support</div>
                <div className="mt-0.5 font-medium">support@stillworks.law</div>
              </div>
              <div>
                <div className="text-muted-foreground">Response SLA</div>
                <div className="mt-0.5 font-medium">Under 2 business hours</div>
              </div>
              <Btn variant="primary" className="w-full justify-center">Open a support ticket</Btn>
            </div>
          </Panel>

          <Panel title={<span className="flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> About</span>}>
            <dl className="grid grid-cols-2 gap-2 p-3 text-[12px]">
              <dt className="text-muted-foreground">Product</dt><dd>StillWorks LegalOS</dd>
              <dt className="text-muted-foreground">Version</dt><dd className="font-mono">2.4.0</dd>
              <dt className="text-muted-foreground">Build</dt><dd className="font-mono">2026.07.21.a3f9</dd>
              <dt className="text-muted-foreground">License</dt><dd>Enterprise · 250 seats</dd>
            </dl>
          </Panel>
        </div>
      </div>
    </div>
  );
}

// Keep unused import happy in strict builds
void EmptyState;
