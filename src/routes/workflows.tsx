import { Workflow, Plus, Play, Pause, Copy, MoreHorizontal, GitBranch, Zap, Clock, ArrowRight } from "lucide-react";
import { Badge, Btn, PageHeader, Panel } from "@/components/page";

const FLOWS = [
  { name: "New client onboarding", triggers: "On client.create", steps: 8, runs: 142, status: "active", author: "Priya" },
  { name: "Hearing prep 3-day",    triggers: "3 days before hearing", steps: 6, runs: 88,  status: "active", author: "Rohan" },
  { name: "Discovery response",    triggers: "On document.receive[type=discovery]", steps: 12, runs: 34, status: "paused", author: "Anika" },
  { name: "Invoice → collection",  triggers: "Invoice overdue 15d", steps: 5, runs: 61, status: "active", author: "Suresh" },
  { name: "Retainer renewal",      triggers: "Retainer expires in 30d", steps: 7, runs: 22, status: "active", author: "Arvind" },
];

const STEPS = [
  { icon: Zap, label: "Trigger", body: "client.create" },
  { icon: GitBranch, label: "Branch", body: "if practice = Litigation" },
  { icon: Workflow, label: "Task", body: "Create intake checklist" },
  { icon: Workflow, label: "Doc",  body: "Generate engagement letter" },
  { icon: Clock, label: "Wait",   body: "Await signature (max 5d)" },
  { icon: Workflow, label: "Notify", body: "Assign lead lawyer" },
];

export default function WorkflowsPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Labs" }, { label: "Workflows" }]}
        title="Workflow builder"
        description="Compose and monitor firm-wide automations. Every step is audited and reversible."
        meta={<Badge tone="primary">Beta</Badge>}
        actions={<><Btn variant="default">Import</Btn><Btn variant="primary"><Plus className="h-3 w-3" />New workflow</Btn></>}
      />
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        <Panel title="Playbooks" className="col-span-5">
          <ul className="divide-y divide-border">
            {FLOWS.map((f) => (
              <li key={f.name} className="flex items-center gap-3 px-3 py-2.5 hover:bg-surface cursor-pointer">
                <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-primary">
                  <Workflow className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-semibold">{f.name}</div>
                  <div className="mt-0.5 text-[11.5px] text-muted-foreground">
                    {f.triggers} · {f.steps} steps · {f.runs} runs · by {f.author}
                  </div>
                </div>
                <Badge tone={f.status === "active" ? "success" : "warning"}>{f.status}</Badge>
                <Btn variant="ghost" size="sm">{f.status === "active" ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}</Btn>
                <Btn variant="ghost" size="sm"><Copy className="h-3 w-3" /></Btn>
                <Btn variant="ghost" size="sm"><MoreHorizontal className="h-3.5 w-3.5" /></Btn>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="New client onboarding · v6" className="col-span-7"
          action={<><Btn variant="default" size="sm">Test run</Btn><Btn variant="primary" size="sm">Publish</Btn></>}>
          <div className="grid grid-cols-1 gap-2 p-4">
            {STEPS.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="flex w-full items-center gap-3 rounded-md border border-border bg-background p-3">
                  <span className="flex h-8 w-8 items-center justify-center rounded-md bg-surface-2 text-muted-foreground">
                    <s.icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{s.label}</div>
                    <div className="mt-0.5 text-[13px] font-medium">{s.body}</div>
                  </div>
                  <Btn variant="ghost" size="sm">Edit</Btn>
                </div>
                {i < STEPS.length - 1 && (
                  <ArrowRight className="mx-1 h-4 w-4 shrink-0 rotate-90 text-muted-foreground" />
                )}
              </div>
            ))}
          </div>
          <div className="border-t border-border px-4 py-3 text-[11.5px] text-muted-foreground">
            Every workflow run is stored in <a className="text-primary hover:underline">Audit log</a> with the actor,
            inputs, outputs, and a cryptographic hash of the resulting state.
          </div>
        </Panel>
      </div>
    </div>
  );
}
