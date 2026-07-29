import { Bell, Check, FileText, Gavel, MessageSquare, Settings2, Ticket, UserPlus } from "lucide-react";
import { Badge, Btn, PageHeader, Panel, Tabs } from "@/components/page";

const NOTIFS = [
  { icon: Ticket,          tone: "danger",  title: "TK-1408 · SLA breached",                body: "Expense reimbursement approval is 3h past SLA. Assigned to Accounts · Suresh.",  when: "2 min ago",  cat: "Ticket",   unread: true },
  { icon: MessageSquare,   tone: "primary", title: "Rohan Mehta mentioned you in CS-2041",  body: "\"@Priya can you take a look at the redlines in section 4.2 before we send?\"", when: "14 min ago", cat: "Chat",     unread: true },
  { icon: FileText,        tone: "primary", title: "Motion_to_Dismiss_v4.pdf shared with you", body: "Anika Rao shared a new document in Kaur v. Meridian.",                       when: "38 min ago", cat: "Document", unread: true },
  { icon: Gavel,           tone: "warning", title: "Hearing tomorrow · Kaur v. Meridian",   body: "Bombay HC · Court 14 · 10:30. Prep bundle not yet finalised.",                  when: "1 hr ago",   cat: "Hearing",  unread: true },
  { icon: UserPlus,        tone: "primary", title: "New person joined — Devika Bhat",       body: "Invited by Arvind Menon as Office Staff. Awaiting first login.",                when: "3 hr ago",   cat: "Admin",    unread: false },
  { icon: Check,           tone: "success", title: "T-8299 · Lease amendment review closed", body: "Vikram Iyer marked the task as complete.",                                     when: "5 hr ago",   cat: "Task",     unread: false },
  { icon: Bell,            tone: "warning", title: "Failed login attempt on your account",  body: "3 failed attempts from 203.145.7.9. If this wasn't you, review your sessions.", when: "Yesterday",  cat: "Security", unread: false },
];

const PREFS = [
  { cat: "Cases",     inapp: true,  email: true,  push: true  },
  { cat: "Tasks",     inapp: true,  email: true,  push: false },
  { cat: "Documents", inapp: true,  email: false, push: false },
  { cat: "Tickets",   inapp: true,  email: true,  push: true  },
  { cat: "Chat",      inapp: true,  email: false, push: true  },
  { cat: "Hearings",  inapp: true,  email: true,  push: true  },
  { cat: "Security",  inapp: true,  email: true,  push: true  },
  { cat: "Admin",     inapp: true,  email: false, push: false },
];

export default function NotificationsPage() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Workspace" }, { label: "Notifications" }]}
        title="Notifications"
        description="24 unread · 168 total this week"
        actions={
          <>
            <Btn variant="default"><Check className="h-3.5 w-3.5" />Mark all read</Btn>
            <Btn variant="default"><Settings2 className="h-3.5 w-3.5" />Preferences</Btn>
          </>
        }
        tabs={
          <Tabs
            active="all"
            items={[
              { key: "all", label: "All", count: 24 },
              { key: "mentions", label: "@ Mentions", count: 4 },
              { key: "assigned", label: "Assigned to me", count: 6 },
              { key: "security", label: "Security", count: 2 },
              { key: "archive", label: "Archive" },
            ]}
          />
        }
      />

      <div className="grid min-h-0 flex-1 grid-cols-1 gap-3 overflow-y-auto p-3 md:grid-cols-12 md:gap-4 md:overflow-hidden md:p-4">
        <Panel className="md:col-span-8" title="Inbox">
          <ul className="divide-y divide-border overflow-y-auto">
            {NOTIFS.map((n, i) => (
              <li key={i} className={`flex gap-3 px-4 py-3 hover:bg-surface ${n.unread ? "bg-primary/[0.03]" : ""}`}>
                <n.icon className={`mt-0.5 h-4 w-4 shrink-0 ${n.tone === "danger" ? "text-destructive" : n.tone === "warning" ? "text-warning" : n.tone === "success" ? "text-success" : "text-primary"}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-medium">{n.title}</span>
                    <Badge tone="neutral">{n.cat}</Badge>
                    {n.unread && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                  </div>
                  <div className="mt-0.5 text-[12.5px] leading-relaxed text-muted-foreground">{n.body}</div>
                  <div className="mt-1 text-[11px] text-muted-foreground">{n.when}</div>
                </div>
                <div className="flex shrink-0 flex-col gap-1">
                  <Btn variant="ghost" size="sm">Open</Btn>
                  <Btn variant="ghost" size="sm">Archive</Btn>
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel className="md:col-span-4" title="Delivery preferences">
          <table className="w-full text-[12.5px]">
            <thead className="bg-surface-2 text-[10.5px] uppercase tracking-[0.06em] text-muted-foreground">
              <tr>
                <th className="px-3 py-2 text-left font-semibold">Category</th>
                <th className="px-3 py-2 text-center font-semibold">In-app</th>
                <th className="px-3 py-2 text-center font-semibold">Email</th>
                <th className="px-3 py-2 text-center font-semibold">Push</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {PREFS.map((p) => (
                <tr key={p.cat}>
                  <td className="px-3 py-2 font-medium">{p.cat}</td>
                  <td className="px-3 py-2 text-center"><Dot on={p.inapp} /></td>
                  <td className="px-3 py-2 text-center"><Dot on={p.email} /></td>
                  <td className="px-3 py-2 text-center"><Dot on={p.push} /></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="border-t border-border p-3 text-[11.5px] text-muted-foreground">
            Email digest sent daily at 08:00 IST. Push delivered via Socket.IO to open sessions.
          </div>
        </Panel>
      </div>
    </div>
  );
}

function Dot({ on }: { on: boolean }) {
  return (
    <span className={`inline-block h-2 w-2 rounded-full ${on ? "bg-primary" : "bg-surface-2 border border-border"}`} />
  );
}
