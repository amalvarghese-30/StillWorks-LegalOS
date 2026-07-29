import { Laptop, Monitor, Smartphone, Tablet, ShieldCheck, LogOut, MapPin, Globe } from "lucide-react";
import { PageHeader, Btn, Badge, Panel } from "@/components/page";

type Device = {
  id: string;
  name: string;
  os: string;
  browser: string;
  kind: "desktop" | "laptop" | "tablet" | "phone";
  ip: string;
  city: string;
  lastActive: string;
  online: boolean;
  trusted: boolean;
  current?: boolean;
};

const DEVICES: Device[] = [
  { id: "d1",  name: "Office Desktop",   os: "Windows 11",  browser: "Chrome 128", kind: "desktop", ip: "10.10.4.21",    city: "Mumbai, IN",     lastActive: "Now",         online: true,  trusted: true, current: true },
  { id: "d2",  name: "MacBook Pro",      os: "macOS 14.5",  browser: "Safari 17",  kind: "laptop",  ip: "192.168.1.14",  city: "Mumbai, IN",     lastActive: "12m ago",     online: true,  trusted: true },
  { id: "d3",  name: "Home PC",          os: "Windows 10",  browser: "Edge 128",   kind: "desktop", ip: "182.71.44.9",   city: "Bengaluru, IN",  lastActive: "2h ago",      online: false, trusted: true },
  { id: "d4",  name: "Chambers Laptop",  os: "Windows 11",  browser: "Firefox 129",kind: "laptop",  ip: "203.100.44.11", city: "Delhi, IN",      lastActive: "Yesterday",   online: false, trusted: true },
  { id: "d5",  name: "iPad Pro",         os: "iPadOS 17",   browser: "Safari 17",  kind: "tablet",  ip: "49.207.11.44",  city: "Mumbai, IN",     lastActive: "3h ago",      online: false, trusted: false },
  { id: "d6",  name: "iPhone 15",        os: "iOS 17.6",    browser: "Safari 17",  kind: "phone",   ip: "49.207.11.44",  city: "Mumbai, IN",     lastActive: "Now",         online: true,  trusted: true },
  { id: "d7",  name: "Pixel 8",          os: "Android 14",  browser: "Chrome 128", kind: "phone",   ip: "150.129.66.10", city: "Pune, IN",       lastActive: "1d ago",      online: false, trusted: false },
  { id: "d8",  name: "Client Kiosk",     os: "Windows 11",  browser: "Chrome 127", kind: "desktop", ip: "10.10.4.99",    city: "Mumbai, IN",     lastActive: "5d ago",      online: false, trusted: false },
];

const iconFor = (k: Device["kind"]) => k === "desktop" ? Monitor : k === "laptop" ? Laptop : k === "tablet" ? Tablet : Smartphone;

export default function DevicesPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "My settings", to: "/user-settings" }, { label: "Devices" }]}
        title="Device management"
        description={`${DEVICES.length} of 12 device slots used. Sign out anywhere with one click.`}
        actions={
          <>
            <Btn variant="outline" size="sm">Trust this device</Btn>
            <Btn variant="primary" size="sm"><LogOut className="h-3.5 w-3.5" /> Sign out all others</Btn>
          </>
        }
      />
      <div className="grid grid-cols-12 gap-4 p-6">
        <div className="col-span-8 space-y-3">
          {DEVICES.map((d) => {
            const Icon = iconFor(d.kind);
            return (
              <div key={d.id} className="flex items-start gap-3 rounded-md border border-border bg-surface p-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded border border-border bg-background text-muted-foreground">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[13.5px] font-semibold">{d.name}</span>
                    {d.current && <Badge tone="primary">Current device</Badge>}
                    {d.trusted && <Badge tone="success"><ShieldCheck className="h-2.5 w-2.5" /> Trusted</Badge>}
                    <Badge tone={d.online ? "success" : "neutral"}>{d.online ? "online" : "offline"}</Badge>
                  </div>
                  <div className="mt-1 text-[12px] text-muted-foreground">{d.os} · {d.browser}</div>
                  <div className="mt-1 flex flex-wrap gap-3 text-[11.5px] text-muted-foreground">
                    <span className="inline-flex items-center gap-1"><Globe className="h-3 w-3" /> {d.ip}</span>
                    <span className="inline-flex items-center gap-1"><MapPin className="h-3 w-3" /> {d.city}</span>
                    <span>Last active {d.lastActive}</span>
                  </div>
                </div>
                <div className="flex shrink-0 flex-col items-end gap-1">
                  {!d.trusted && <Btn variant="outline" size="sm">Trust</Btn>}
                  {!d.current && <Btn variant="ghost" size="sm" className="text-destructive"><LogOut className="h-3 w-3" /> Sign out</Btn>}
                </div>
              </div>
            );
          })}
        </div>
        <div className="col-span-4 space-y-3">
          <Panel title="Session security">
            <div className="space-y-2 p-3 text-[12.5px]">
              <Row k="2-step verification"><Badge tone="success">Enforced</Badge></Row>
              <Row k="Passkey"><Badge tone="success">Registered</Badge></Row>
              <Row k="Session length">12 hours</Row>
              <Row k="Idle timeout">30 minutes</Row>
              <Row k="Concurrent limit">12 devices</Row>
              <Row k="IP allowlist"><Badge tone="warning">Firm subnet only</Badge></Row>
            </div>
          </Panel>
          <Panel title="Recent sign-in activity">
            <ul className="divide-y divide-border text-[12px]">
              {[
                { who: "Chrome · Windows",   where: "Mumbai · 10.10.4.21", when: "Now",       ok: true },
                { who: "Safari · iPhone",    where: "Mumbai · 49.207.…",   when: "12m ago",   ok: true },
                { who: "Edge · Windows",     where: "Bengaluru · 182.71.…",when: "2h ago",    ok: true },
                { who: "Chrome · Android",   where: "Unknown · 150.129.…", when: "1d ago",    ok: false },
              ].map((r, i) => (
                <li key={i} className="flex items-start gap-2 px-3 py-2">
                  <span className={`mt-1 h-1.5 w-1.5 rounded-full ${r.ok ? "bg-success" : "bg-warning"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium">{r.who}</div>
                    <div className="text-[10.5px] text-muted-foreground">{r.where}</div>
                  </div>
                  <span className="text-[10.5px] text-muted-foreground">{r.when}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{k}</span>
      <span>{children}</span>
    </div>
  );
}
