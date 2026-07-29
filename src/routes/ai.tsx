import {
  Sparkles, Send, Wand2, FileSearch, Scale, ClipboardList, BookOpen, Zap, Bot, User, Paperclip, Command,
} from "lucide-react";
import { Avatar, Badge, Btn, PageHeader, Panel } from "@/components/page";
import { LiveBadge } from "@/components/collab";

const AGENTS = [
  { icon: Wand2,        name: "Draft assistant",       body: "Generate contracts, notices, motions, and correspondence from your firm's templates." },
  { icon: FileSearch,   name: "Discovery reader",      body: "Extract facts, dates, parties and obligations across large document sets." },
  { icon: Scale,        name: "Precedent finder",      body: "Search Indian case law and firm precedents by legal issue and jurisdiction." },
  { icon: ClipboardList,name: "Summarizer",            body: "Timeline, key facts, obligations, risks — for any case, client, or document." },
  { icon: BookOpen,     name: "Compliance advisor",    body: "Check clauses against regulatory frameworks and internal policy." },
  { icon: Zap,          name: "Workflow accelerator",  body: "Turn any playbook into a repeatable, auditable AI-driven workflow." },
];

const HISTORY = [
  { title: "Summarize Kaur v. Meridian",      when: "12 min ago",  agent: "Summarizer" },
  { title: "Extract obligations from SPA v3", when: "1 hr ago",    agent: "Discovery reader" },
  { title: "Draft rejoinder — set 2",         when: "Yesterday",   agent: "Draft assistant" },
  { title: "Find precedents · §138 NI Act",   when: "2 days ago",  agent: "Precedent finder" },
];

const MESSAGES = [
  { from: "user", body: "Summarize the current status of Kaur v. Meridian in 5 bullets." },
  { from: "ai",   body: "• Discovery closes 12 Aug 2026\n• Motion to Dismiss v4 filed 20 Jul\n• Next hearing 22 Jul, Bombay HC Court 14\n• Expert report due 05 Aug\n• Client agreed to mediation window in last week of August", grounded: 6 },
  { from: "user", body: "Draft a two-paragraph client update based on the above." },
];

export default function AIWorkspacePage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Labs" }, { label: "AI Workspace" }]}
        title="AI Workspace"
        description="Grounded copilots for drafting, discovery, precedent search, and workflow automation."
        meta={<><Badge tone="primary">Beta</Badge><LiveBadge label="ONLINE" /></>}
        actions={<><Btn variant="default">History</Btn><Btn variant="primary"><Sparkles className="h-3.5 w-3.5" />New session</Btn></>}
      />
      <div className="grid min-h-0 flex-1 grid-cols-12 gap-4 overflow-y-auto p-4">
        <aside className="col-span-3 flex flex-col gap-4">
          <Panel title="Agents">
            <ul className="divide-y divide-border">
              {AGENTS.map((a) => (
                <li key={a.name} className="flex gap-2.5 px-3 py-2.5 hover:bg-surface cursor-pointer">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
                    <a.icon className="h-3.5 w-3.5" />
                  </span>
                  <div className="min-w-0">
                    <div className="text-[12.5px] font-semibold">{a.name}</div>
                    <div className="mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">{a.body}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel title="Recent sessions">
            <ul className="divide-y divide-border">
              {HISTORY.map((h) => (
                <li key={h.title} className="flex flex-col gap-0.5 px-3 py-2 hover:bg-surface cursor-pointer">
                  <span className="truncate text-[12.5px] font-medium">{h.title}</span>
                  <span className="text-[10.5px] text-muted-foreground">{h.agent} · {h.when}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </aside>

        <section className="col-span-9 flex min-h-0 flex-col">
          <Panel title={<span className="flex items-center gap-2"><Wand2 className="h-3.5 w-3.5 text-primary" />Draft assistant · Kaur v. Meridian</span>}>
            <div className="flex min-h-0 flex-col">
              <ol className="flex-1 space-y-3 overflow-y-auto p-4">
                {MESSAGES.map((m, i) => (
                  <li key={i} className={`flex gap-2.5 ${m.from === "user" ? "" : ""}`}>
                    <span className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${m.from === "user" ? "bg-surface-2 text-muted-foreground" : "bg-primary/15 text-primary"}`}>
                      {m.from === "user" ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                        {m.from === "user" ? "You" : "Draft assistant"}
                      </div>
                      <div className="mt-1 whitespace-pre-wrap text-[13px] leading-relaxed text-foreground">{m.body}</div>
                      {m.grounded !== undefined && (
                        <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                          <Badge tone="info">grounded</Badge>
                          {m.grounded} sources · <a className="text-primary hover:underline">show citations</a>
                        </div>
                      )}
                    </div>
                  </li>
                ))}
                <li className="flex gap-2.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
                    <Bot className="h-3.5 w-3.5" />
                  </span>
                  <div className="text-[13px] text-muted-foreground">
                    <span className="inline-flex gap-1">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary [animation-delay:150ms]" />
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary [animation-delay:300ms]" />
                    </span>
                    <span className="ml-2">Drafting…</span>
                  </div>
                </li>
              </ol>
              <div className="border-t border-border p-3">
                <div className="flex items-start gap-2 rounded-md border border-border bg-background p-2 focus-within:border-primary">
                  <Avatar name="Priya Sharma" size={24} />
                  <textarea
                    placeholder="Ask anything — grounded in this matter's documents, hearings, and correspondence…"
                    className="min-h-8 flex-1 resize-none bg-transparent text-[13px] placeholder:text-muted-foreground focus:outline-none"
                  />
                  <Btn variant="ghost" size="sm"><Paperclip className="h-3.5 w-3.5" /></Btn>
                  <Btn variant="primary" size="sm"><Send className="h-3.5 w-3.5" />Send</Btn>
                </div>
                <div className="mt-2 flex items-center gap-2 text-[10.5px] text-muted-foreground">
                  <span className="kbd"><Command className="h-2.5 w-2.5" />K</span> commands
                  <span className="mx-1">·</span>
                  <Badge tone="neutral">Model · legal-lg</Badge>
                  <Badge tone="neutral">Context · CS-2041</Badge>
                  <span className="ml-auto">Everything you send is private to your firm.</span>
                </div>
              </div>
            </div>
          </Panel>
        </section>
      </div>
    </div>
  );
}
