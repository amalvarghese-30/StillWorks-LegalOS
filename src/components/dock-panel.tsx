import { Activity, Clock, Eye, MessageSquare, X } from "lucide-react";
import { useDock, type DockPanel as DockPanelKey } from "@/lib/dock";

const TITLES: Record<Exclude<DockPanelKey, null>, string> = {
  chat: "Chat",
  timeline: "Timeline",
  preview: "Preview",
  activity: "Activity",
};

export function DockPanel() {
  const { panel, close, width } = useDock();
  if (!panel) return null;
  const title = TITLES[panel];
  return (
    <aside
      data-dock-panel
      className="hidden shrink-0 flex-col border-l border-border bg-surface lg:flex"
      style={{ width }}
    >
      <div className="flex h-10 items-center justify-between border-b border-border px-3">
        <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
          {panel === "chat" && <MessageSquare className="h-3.5 w-3.5 text-primary" />}
          {panel === "timeline" && <Clock className="h-3.5 w-3.5 text-primary" />}
          {panel === "preview" && <Eye className="h-3.5 w-3.5 text-primary" />}
          {panel === "activity" && <Activity className="h-3.5 w-3.5 text-primary" />}
          {title}
        </div>
        <button
          onClick={close}
          className="rounded p-1 text-muted-foreground hover:bg-surface-2 hover:text-foreground"
          aria-label="Close dock"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-3 text-[12.5px]">
        {panel === "chat" && <DockChat />}
        {panel === "timeline" && <DockTimeline />}
        {panel === "preview" && <DockPreview />}
        {panel === "activity" && <DockActivity />}
      </div>
    </aside>
  );
}

function DockChat() {
  const msgs = [
    { who: "Rohan Mehta", txt: "Draft is up for review — Motion v4", when: "12:04" },
    { who: "Anika Rao", txt: "Uploaded exhibits pack (14 files)", when: "12:22" },
    { who: "You", txt: "Reviewing now. Add to CS-2041.", when: "12:24" },
  ];
  return (
    <ul className="space-y-2">
      {msgs.map((m, i) => (
        <li key={i} className="rounded-md border border-border bg-background p-2">
          <div className="flex items-baseline justify-between">
            <span className="text-[12px] font-semibold">{m.who}</span>
            <span className="font-mono text-[10.5px] text-muted-foreground">{m.when}</span>
          </div>
          <div className="mt-0.5 text-[12.5px] text-muted-foreground">{m.txt}</div>
        </li>
      ))}
    </ul>
  );
}
function DockTimeline() {
  const ev = [
    { at: "12:24", who: "You", txt: "Moved T-8398 to Review" },
    { at: "12:22", who: "Anika", txt: "Uploaded exhibits" },
    { at: "12:14", who: "System", txt: "SLA reminder — TCK-1204" },
  ];
  return (
    <ol className="space-y-3">
      {ev.map((e, i) => (
        <li key={i} className="flex gap-2">
          <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary" />
          <div>
            <div className="text-[12.5px]">
              <span className="font-semibold">{e.who}</span> {e.txt}
            </div>
            <div className="font-mono text-[10.5px] text-muted-foreground">{e.at}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
function DockPreview() {
  return (
    <div className="space-y-2">
      <div className="font-mono text-[10.5px] uppercase tracking-wider text-muted-foreground">
        Case CS-2041
      </div>
      <div className="text-[14px] font-semibold">Kaur v. Meridian Holdings</div>
      <div className="text-[12px] text-muted-foreground">Bombay HC · Civil · Contract dispute</div>
      <div className="mt-2 grid grid-cols-2 gap-2 text-[11.5px]">
        <div className="rounded border border-border bg-background p-2">
          <div className="text-muted-foreground">Stage</div>
          <div className="font-semibold">Discovery</div>
        </div>
        <div className="rounded border border-border bg-background p-2">
          <div className="text-muted-foreground">Next hearing</div>
          <div className="font-semibold">Aug 04</div>
        </div>
      </div>
    </div>
  );
}
function DockActivity() {
  return (
    <ul className="space-y-1.5 text-[12px]">
      <li>Priya opened Case CS-2041</li>
      <li>Rohan pushed Motion v4</li>
      <li>Ticket TCK-1204 escalated</li>
      <li>Backup completed (nightly)</li>
    </ul>
  );
}
