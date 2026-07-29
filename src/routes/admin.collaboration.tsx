import { Activity, Users, MessageSquare, Briefcase, MessagesSquare, Laptop, Radio, Wifi } from "lucide-react";
import { PageHeader, Btn, Badge, Avatar } from "@/components/page";
import { Panel } from "@/components/page";
import { useRealtime, useLiveTick } from "@/lib/realtime";
import { useOnlineCount, useRoster } from "@/lib/presence";
import { LiveBadge, LivePulse } from "@/components/collab";

export default function CollaborationOps() {
  const rt = useRealtime();
  const online = useOnlineCount();
  const roster = useRoster();
  const tick = useLiveTick(4000);

  const activeChats  = 14 + (tick % 5);
  const openThreads  = 22 + (tick % 3);
  const activeCases  = 18;
  const devices      = 34 + (tick % 2);
  const socketPeak   = 68;

  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Administration", to: "/administration" }, { label: "Collaboration ops" }]}
        title="Collaboration operations"
        description="Realtime pulse across every user, room and connected device. Live socket telemetry."
        meta={<LiveBadge />}
        actions={
          <>
            <Btn variant="outline" size="sm">Export snapshot</Btn>
            <Btn variant="primary" size="sm">Open incident</Btn>
          </>
        }
      />
      <div className="grid grid-cols-12 gap-4 p-6">
        <Stat icon={Users}          label="Online users"      value={online}       hint={`${roster.length} total`} />
        <Stat icon={MessagesSquare} label="Active chats"      value={activeChats}  hint="last 5 min" />
        <Stat icon={MessageSquare}  label="Open threads"      value={openThreads}  hint="awaiting reply" />
        <Stat icon={Briefcase}      label="Active cases"      value={activeCases}  hint="collaboration in progress" />
        <Stat icon={Laptop}         label="Connected devices" value={devices}      hint="across the firm" />
        <Stat icon={Radio}          label="Socket connections" value={devices + 4} hint={`peak ${socketPeak} today`} />

        <div className="col-span-8">
          <Panel title="Socket.IO health" action={<Badge tone={rt.state === "connected" ? "success" : rt.state === "offline" ? "danger" : "warning"}>{rt.state}</Badge>}>
            <div className="grid grid-cols-4 gap-3 p-4 text-[12.5px]">
              <KV k="Region">{rt.region}</KV>
              <KV k="Latency (p50)"><span className="font-mono tabular-nums">{rt.latencyMs} ms</span></KV>
              <KV k="Socket ID"><span className="truncate font-mono">{rt.socketId}</span></KV>
              <KV k="Connected since">{new Date(rt.connectedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</KV>
              <KV k="Namespace">/legalos</KV>
              <KV k="Transport">websocket</KV>
              <KV k="Heartbeat">25 s</KV>
              <KV k="Reconnect policy">exp backoff · 8 tries</KV>
            </div>
            <div className="border-t border-border p-4">
              <div className="mb-2 flex items-center justify-between text-[11px] text-muted-foreground">
                <span>Latency (last 60s)</span><span className="font-mono tabular-nums">min 22 · avg {rt.latencyMs} · max 214 ms</span>
              </div>
              <Sparkline seed={tick} />
            </div>
          </Panel>
        </div>

        <div className="col-span-4">
          <Panel title="Live user status">
            <div className="max-h-[420px] overflow-y-auto">
              {roster.map((u) => {
                const dot = u.status === "online" ? "bg-success" : u.status === "busy" ? "bg-warning" : u.status === "away" ? "bg-muted-foreground" : "bg-border-strong";
                return (
                  <div key={u.id} className="flex items-center gap-2 border-b border-border px-3 py-1.5 last:border-0 hover:bg-surface">
                    <span className="relative">
                      <Avatar name={u.name} size={22} />
                      <span className={`absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full ring-2 ring-background ${dot}`} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[12.5px] font-medium">{u.name}</div>
                      <div className="truncate text-[10.5px] text-muted-foreground">{u.role} · {u.status}</div>
                    </div>
                    <span className="text-[10.5px] font-mono text-muted-foreground">{u.lastSeenMinutes === 0 ? "now" : `${u.lastSeenMinutes}m`}</span>
                  </div>
                );
              })}
            </div>
          </Panel>
        </div>

        <div className="col-span-8">
          <Panel title="Active conversations">
            <table className="w-full text-[12.5px]">
              <thead>
                <tr className="border-b border-border text-left text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground">
                  <th className="px-3 py-2">Room</th><th className="px-3 py-2">Members</th><th className="px-3 py-2">Msgs/min</th><th className="px-3 py-2">Latency</th><th className="px-3 py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { r: "#litigation-team",        m: 12, mp: 3.4, l: 42 },
                  { r: "CS-2041 · Kaur v. Meridian", m: 6, mp: 2.1, l: 51 },
                  { r: "#announcements",          m: 42, mp: 0.2, l: 38 },
                  { r: "Hearings war-room",       m: 6,  mp: 1.6, l: 47 },
                  { r: "TK-1408 · SLA breach",    m: 4,  mp: 4.9, l: 63 },
                ].map((row) => (
                  <tr key={row.r} className="border-b border-border last:border-0 hover:bg-surface">
                    <td className="px-3 py-2 font-medium">{row.r}</td>
                    <td className="px-3 py-2 font-mono tabular-nums">{row.m}</td>
                    <td className="px-3 py-2 font-mono tabular-nums">{row.mp.toFixed(1)}</td>
                    <td className="px-3 py-2 font-mono tabular-nums">{row.l} ms</td>
                    <td className="px-3 py-2"><span className="inline-flex items-center gap-1 text-success"><LivePulse /> live</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Panel>
        </div>

        <div className="col-span-4">
          <Panel title="Realtime alerts">
            <ul className="divide-y divide-border text-[12.5px]">
              {[
                { t: "warning", body: "Room #ip-practice — heartbeat missed once", when: "12s ago" },
                { t: "info",    body: "Reconnect burst on ap-south-1 · 4 clients", when: "1m ago" },
                { t: "success", body: "Backpressure normalized",                    when: "3m ago" },
                { t: "info",    body: "New device joined: Windows · Priya",         when: "8m ago" },
              ].map((a, i) => (
                <li key={i} className="flex items-start gap-2 px-3 py-2">
                  <Badge tone={a.t as any}>{a.t}</Badge>
                  <div className="min-w-0 flex-1">
                    <div className="truncate">{a.body}</div>
                    <div className="text-[10.5px] text-muted-foreground">{a.when}</div>
                  </div>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}

function Stat({ icon: Icon, label, value, hint }: { icon: any; label: string; value: number | string; hint?: string }) {
  return (
    <div className="col-span-2 rounded-md border border-border bg-surface p-3">
      <div className="mb-1 flex items-center gap-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
        <Icon className="h-3 w-3" /> {label}
      </div>
      <div className="flex items-baseline gap-2">
        <span className="font-mono text-[22px] font-semibold tabular-nums">{value}</span>
        <LivePulse />
      </div>
      {hint && <div className="mt-1 text-[10.5px] text-muted-foreground">{hint}</div>}
    </div>
  );
}
function KV({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground">{k}</div>
      <div className="mt-0.5">{children}</div>
    </div>
  );
}
function Sparkline({ seed }: { seed: number }) {
  const pts = Array.from({ length: 40 }, (_, i) => {
    const v = 40 + Math.sin((i + seed) * 0.6) * 22 + Math.sin(i * 0.15) * 8;
    return `${(i / 39) * 100},${100 - v}`;
  }).join(" ");
  return (
    <svg viewBox="0 0 100 100" className="h-24 w-full">
      <polyline fill="none" stroke="hsl(var(--primary))" strokeWidth="1.2" points={pts} />
    </svg>
  );
}
