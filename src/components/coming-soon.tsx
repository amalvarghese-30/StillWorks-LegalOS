import { ArrowRight, Sparkles } from "lucide-react";
import { PageHeader, Panel, Badge } from "./page";
import type { ReactNode } from "react";

export function ComingSoon({
  title,
  description,
  icon,
  eta,
  roadmap,
  breadcrumbs,
}: {
  title: string;
  description: string;
  icon?: ReactNode;
  eta: string;
  roadmap: { phase: string; features: string[]; state: "shipping" | "next" | "planned" }[];
  breadcrumbs?: { label: string; to?: string }[];
}) {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title={title}
        description={description}
        breadcrumbs={breadcrumbs}
        meta={
          <Badge tone="warning">
            <Sparkles className="h-3 w-3" /> Coming soon
          </Badge>
        }
      />
      <div className="grid min-h-0 flex-1 gap-4 overflow-y-auto p-4 lg:grid-cols-[1fr_360px]">
        <Panel title="Overview">
          <div className="space-y-4 p-4">
            <div className="flex items-start gap-3 rounded-lg border border-dashed border-border bg-surface-2/40 p-4">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-primary">
                {icon}
              </div>
              <div>
                <div className="text-[13px] font-semibold">{title}</div>
                <div className="mt-1 text-[12.5px] text-muted-foreground">{description}</div>
                <div className="mt-3 flex items-center gap-2 text-[11px]">
                  <span className="rounded bg-warning/15 px-1.5 py-0.5 font-semibold text-warning">
                    ETA · {eta}
                  </span>
                  <span className="rounded bg-surface-2 px-1.5 py-0.5 text-muted-foreground">
                    Preview slot reserved
                  </span>
                </div>
              </div>
            </div>

            <div>
              <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                Roadmap
              </div>
              <ul className="space-y-2">
                {roadmap.map((r) => (
                  <li key={r.phase} className="rounded-md border border-border bg-background p-3">
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-1.5 w-1.5 rounded-full ${r.state === "shipping" ? "bg-primary" : r.state === "next" ? "bg-info" : "bg-muted-foreground"}`}
                      />
                      <span className="text-[12.5px] font-semibold">{r.phase}</span>
                      <Badge
                        tone={
                          r.state === "shipping"
                            ? "primary"
                            : r.state === "next"
                              ? "info"
                              : "neutral"
                        }
                      >
                        {r.state}
                      </Badge>
                    </div>
                    <ul className="mt-2 space-y-0.5 text-[12px] text-muted-foreground">
                      {r.features.map((f) => (
                        <li key={f} className="flex items-center gap-1.5">
                          <ArrowRight className="h-3 w-3 text-primary/60" /> {f}
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Panel>
        <div className="space-y-4">
          <Panel title="What you can do today">
            <ul className="divide-y divide-border text-[12.5px]">
              <li className="px-3 py-2.5">Vote for priority in the changelog</li>
              <li className="px-3 py-2.5">Register interest with your workspace admin</li>
              <li className="px-3 py-2.5">Explore adjacent modules already shipped</li>
            </ul>
          </Panel>
          <Panel title="Related">
            <ul className="divide-y divide-border text-[12.5px]">
              <li className="px-3 py-2.5">
                <a className="hover:text-primary" href="/changelog">
                  Release notes
                </a>
              </li>
              <li className="px-3 py-2.5">
                <a className="hover:text-primary" href="/help">
                  Help center
                </a>
              </li>
              <li className="px-3 py-2.5">
                <a className="hover:text-primary" href="/settings">
                  Workspace settings
                </a>
              </li>
            </ul>
          </Panel>
        </div>
      </div>
    </div>
  );
}
