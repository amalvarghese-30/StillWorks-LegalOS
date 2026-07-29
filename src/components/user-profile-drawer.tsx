import {
  X,
  Mail,
  Phone,
  Briefcase,
  CheckSquare,
  MessageSquare,
  Video,
  PhoneCall,
} from "lucide-react";
import { Avatar, Btn, Badge } from "./page";
import { usePresenceFor } from "../lib/presence";

export type UserProfileRef = {
  id: string;
  name: string;
  role: string;
  department?: string;
  email?: string;
  phone?: string;
};

const statusTone: Record<string, "success" | "warning" | "neutral" | "info"> = {
  online: "success",
  busy: "warning",
  away: "info",
  offline: "neutral",
};

export function UserProfileDrawer({
  user,
  onClose,
}: {
  user: UserProfileRef | null;
  onClose: () => void;
}) {
  if (!user) return null;
  const presence = usePresenceFor("user:" + user.id);
  const status = presence.viewers[0]?.status ?? "online";

  return (
    <div className="fixed inset-0 z-[70] flex" role="dialog" aria-modal>
      <button aria-label="Close" onClick={onClose} className="flex-1 bg-black/40" />
      <aside className="flex h-full w-[380px] flex-col border-l border-border bg-background shadow-xl">
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-border px-4">
          <div className="text-[13px] font-semibold">Profile</div>
          <button
            onClick={onClose}
            className="rounded p-1 text-muted-foreground hover:bg-surface hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        </header>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex items-start gap-3 border-b border-border p-4">
            <div className="relative">
              <Avatar name={user.name} size={56} />
              <span
                className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full ring-2 ring-background ${status === "online" ? "bg-success" : status === "busy" ? "bg-warning" : status === "away" ? "bg-muted-foreground" : "bg-border-strong"}`}
              />
            </div>
            <div className="min-w-0 flex-1">
              <div className="truncate text-[15px] font-semibold">{user.name}</div>
              <div className="text-[12.5px] text-muted-foreground">
                {user.role}
                {user.department ? ` · ${user.department}` : ""}
              </div>
              <div className="mt-2 flex items-center gap-1.5">
                <Badge tone={statusTone[status] ?? "neutral"}>{status}</Badge>
                <span className="text-[11px] text-muted-foreground">Active now</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1 border-b border-border p-3">
            <QuickBtn icon={MessageSquare} label="Message" />
            <QuickBtn icon={PhoneCall} label="Call" disabled />
            <QuickBtn icon={Video} label="Video" disabled />
            <QuickBtn icon={Mail} label="Email" />
          </div>

          <section className="border-b border-border p-4 text-[12.5px]">
            <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Contact
            </div>
            <div className="space-y-1.5">
              <Row icon={Mail}>
                {user.email ?? `${user.name.split(" ")[0]?.toLowerCase()}@stillworks.legal`}
              </Row>
              <Row icon={Phone}>{user.phone ?? "+91 98200 12345"}</Row>
              <Row icon={Briefcase}>{user.department ?? "Litigation"}</Row>
            </div>
          </section>

          <section className="border-b border-border p-4 text-[12.5px]">
            <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Currently working on
            </div>
            <div className="space-y-1.5">
              <Row icon={Briefcase}>CS-2041 · Kaur v. Meridian Holdings</Row>
              <Row icon={Briefcase}>CS-2118 · Aeon Labs — IP Portfolio</Row>
              <Row icon={CheckSquare}>T-8421 · Draft motion revision</Row>
            </div>
          </section>

          <section className="p-4 text-[12.5px]">
            <div className="mb-2 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
              Recent activity
            </div>
            <ol className="space-y-2">
              <Activity time="12m ago" body="Uploaded Motion_v5.pdf to CS-2041" />
              <Activity time="34m ago" body="Commented on T-8412" />
              <Activity time="1h ago" body="Joined #litigation-team" />
              <Activity time="Yesterday" body="Marked TK-1408 resolved" />
            </ol>
          </section>
        </div>
        <footer className="flex shrink-0 items-center justify-between border-t border-border px-3 py-2">
          <span className="text-[11px] text-muted-foreground">
            ID <span className="font-mono">{user.id}</span>
          </span>
          <Btn variant="outline" size="sm">
            View full profile
          </Btn>
        </footer>
      </aside>
    </div>
  );
}

function QuickBtn({
  icon: Icon,
  label,
  disabled,
}: {
  icon: any;
  label: string;
  disabled?: boolean;
}) {
  return (
    <button
      disabled={disabled}
      className="flex flex-col items-center gap-1 rounded-md border border-border bg-surface py-2 text-[11px] text-foreground hover:bg-accent disabled:opacity-40"
      title={disabled ? "Coming soon" : label}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}
function Row({ icon: Icon, children }: { icon: any; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2 text-foreground">
      <Icon className="h-3.5 w-3.5 text-muted-foreground" />
      <span className="truncate">{children}</span>
    </div>
  );
}
function Activity({ time, body }: { time: string; body: string }) {
  return (
    <li className="flex items-start gap-2">
      <span className="mt-1 h-1.5 w-1.5 rounded-full bg-primary" />
      <div className="min-w-0 flex-1">
        <div className="truncate">{body}</div>
        <div className="text-[10.5px] text-muted-foreground">{time}</div>
      </div>
    </li>
  );
}
