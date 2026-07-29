import { useEffect, useState } from "react";
import { PageHeader, Panel, Btn, Badge, Avatar } from "@/components/page";
import { Breadcrumbs, Presence, pushToast } from "@/components/enterprise";
import { useTheme, type Theme } from "@/lib/theme";
import {
  User,
  Shield,
  Sliders,
  Accessibility,
  Monitor,
  Smartphone,
  LogOut,
  Check,
  KeyRound,
  Moon,
  Sun,
} from "lucide-react";

const SECTIONS = [
  { key: "profile", label: "Profile", icon: User },
  { key: "security", label: "Security", icon: Shield },
  { key: "preferences", label: "Preferences", icon: Sliders },
  { key: "accessibility", label: "Accessibility", icon: Accessibility },
] as const;

export default function UserSettings() {
  const [section, setSection] = useState<(typeof SECTIONS)[number]["key"]>("profile");
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="My settings"
        description="Manage your account, security, preferences and accessibility."
        breadcrumbs={[{ label: "Home", to: "/" }, { label: "My settings" }]}
        meta={<Badge tone="primary">Personal</Badge>}
      />
      <div className="grid min-h-0 flex-1 grid-cols-[220px_1fr] gap-0">
        <nav className="border-r border-border bg-surface/40 p-3">
          <ul className="space-y-0.5">
            {SECTIONS.map((s) => (
              <li key={s.key}>
                <button
                  onClick={() => setSection(s.key)}
                  className={`flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] ${
                    section === s.key ? "bg-surface-2 text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <s.icon className="h-4 w-4" />
                  {s.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-h-0 overflow-y-auto p-6">
          {section === "profile" && <ProfileSection />}
          {section === "security" && <SecuritySection />}
          {section === "preferences" && <PreferencesSection />}
          {section === "accessibility" && <AccessibilitySection />}
        </div>
      </div>
    </div>
  );
}

function ProfileSection() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Panel title="Profile">
        <div className="flex items-start gap-4 p-4">
          <div className="relative">
            <Avatar name="Priya Sharma" size={72} />
            <button className="absolute -bottom-1 -right-1 rounded-md border border-border bg-background px-1.5 py-0.5 text-[10.5px] font-semibold shadow-sm">
              Change
            </button>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-3">
            <Field label="Full name" defaultValue="Priya Sharma" />
            <Field label="Designation" defaultValue="Senior Lawyer" />
            <Field label="Email" defaultValue="priya.sharma@stillworks.law" />
            <Field label="Phone" defaultValue="+91 98765 43210" />
            <Field label="Department" defaultValue="Litigation" />
            <Field label="Location" defaultValue="Mumbai, IN" />
            <Field label="Address" defaultValue="Level 14, Trident Tower, BKC" full />
            <Field label="Emergency contact" defaultValue="Neha Sharma · +91 98200 11223" full />
            <Field label="Bio" defaultValue="Litigation lead with a focus on commercial disputes and IP arbitration." full textarea />
          </div>
        </div>
        <footer className="flex items-center justify-end gap-2 border-t border-border px-4 py-3">
          <Btn variant="outline">Cancel</Btn>
          <Btn variant="primary" onClick={() => pushToast({ tone: "success", title: "Profile saved" })}>
            Save changes
          </Btn>
        </footer>
      </Panel>
    </div>
  );
}

function SecuritySection() {
  const sessions = [
    { device: "MacBook Pro · Chrome", ip: "203.0.113.7", location: "Mumbai, IN", last: "Just now", current: true, icon: Monitor },
    { device: "iPhone 15 · Safari", ip: "203.0.113.24", location: "Mumbai, IN", last: "12 min ago", icon: Smartphone },
    { device: "Windows · Edge", ip: "198.51.100.12", location: "Delhi, IN", last: "3 days ago", icon: Monitor },
  ];
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Panel title="Change password">
        <div className="grid grid-cols-2 gap-3 p-4">
          <Field label="Current password" type="password" />
          <div />
          <Field label="New password" type="password" />
          <Field label="Confirm new password" type="password" />
        </div>
        <PolicyList />
        <footer className="flex items-center justify-end gap-2 border-t border-border px-4 py-3">
          <Btn variant="primary" onClick={() => pushToast({ tone: "success", title: "Password updated" })}>Update password</Btn>
        </footer>
      </Panel>

      <Panel title="Multi-factor authentication">
        <div className="flex items-center justify-between p-4">
          <div>
            <div className="text-[13px] font-medium">Authenticator app</div>
            <div className="mt-0.5 text-[12px] text-muted-foreground">
              Coming soon — protect your account with time-based one-time codes.
            </div>
          </div>
          <Btn variant="outline" disabled>Set up</Btn>
        </div>
      </Panel>

      <Panel title="Active sessions & trusted devices">
        <ul className="divide-y divide-border">
          {sessions.map((s) => (
            <li key={s.device} className="flex items-center gap-3 px-4 py-3">
              <s.icon className="h-4 w-4 text-muted-foreground" />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[13px] font-medium">
                  {s.device}
                  {s.current && <Badge tone="success">Current</Badge>}
                </div>
                <div className="text-[11.5px] text-muted-foreground">
                  {s.ip} · {s.location} · {s.last}
                </div>
              </div>
              {!s.current && (
                <Btn variant="outline">
                  <LogOut className="h-3.5 w-3.5" /> Revoke
                </Btn>
              )}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Login history">
        <ul className="divide-y divide-border">
          {[
            { at: "2026-07-21 09:14", ip: "203.0.113.7", ok: true },
            { at: "2026-07-20 18:02", ip: "203.0.113.7", ok: true },
            { at: "2026-07-19 22:47", ip: "198.51.100.12", ok: false },
          ].map((h) => (
            <li key={h.at} className="flex items-center justify-between px-4 py-2.5 text-[12.5px]">
              <span className="font-mono tabular-nums text-muted-foreground">{h.at}</span>
              <span className="font-mono text-muted-foreground">{h.ip}</span>
              {h.ok ? <Badge tone="success">Success</Badge> : <Badge tone="danger">Failed</Badge>}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Session timeout">
        <div className="flex items-center justify-between p-4">
          <div className="text-[13px]">Automatically sign out after inactivity</div>
          <select className="h-8 rounded-md border border-border bg-background px-2 text-[12.5px]">
            <option>15 minutes</option>
            <option>30 minutes</option>
            <option>1 hour</option>
            <option>4 hours</option>
          </select>
        </div>
      </Panel>
    </div>
  );
}

function PolicyList() {
  const items = ["At least 12 characters", "One uppercase and one number", "One symbol", "No dictionary words"];
  return (
    <ul className="space-y-1 border-t border-border px-4 py-3">
      {items.map((i) => (
        <li key={i} className="flex items-center gap-2 text-[12px] text-muted-foreground">
          <Check className="h-3 w-3 text-success" /> {i}
        </li>
      ))}
    </ul>
  );
}

function PreferencesSection() {
  const { theme, setTheme } = useTheme();
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Panel title="Appearance">
        <Row label="Theme">
          <SegSelect
            options={["Light", "Dark"]}
            value={theme === "dark" ? "Dark" : "Light"}
            onChange={(v) => setTheme(v.toLowerCase() as Theme)}
          />
        </Row>
        <Row label="Density">
          <SegSelect options={["Comfortable", "Compact"]} value="Comfortable" />
        </Row>
      </Panel>
      <Panel title="Locale">
        <Row label="Language"><SelectInput options={["English (India)", "English (US)", "हिन्दी", "मराठी"]} /></Row>
        <Row label="Time zone"><SelectInput options={["Asia/Kolkata (IST)", "UTC", "America/New_York"]} /></Row>
        <Row label="Date format"><SelectInput options={["21 Jul 2026", "07/21/2026", "2026-07-21"]} /></Row>
        <Row label="Time format"><SelectInput options={["24-hour", "12-hour"]} /></Row>
      </Panel>
      <Panel title="Startup">
        <Row label="Default dashboard"><SelectInput options={["Litigation overview", "Personal", "Firm-wide"]} /></Row>
        <Row label="Landing page after login"><SelectInput options={["Dashboard", "My tasks", "Cases", "Calendar"]} /></Row>
      </Panel>
      <Panel title="Notifications">
        <PrefMatrix
          rows={[
            "Case updates",
            "Task assigned",
            "Mentions",
            "Document approvals",
            "SLA breaches",
            "Weekly digest",
          ]}
          channels={["In-app", "Email", "Push"]}
        />
      </Panel>
    </div>
  );
}

function AccessibilitySection() {
  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Panel title="Display">
        <Toggle label="High contrast" description="Increase contrast for text and UI chrome." />
        <Row label="Font scale">
          <SegSelect options={["Small", "Default", "Large", "X-Large"]} value="Default" />
        </Row>
        <Toggle label="Reduced motion" description="Minimize animations across the application." />
      </Panel>
      <Panel title="Interaction">
        <Toggle label="Enhanced focus indicators" description="Show a bolder focus ring on interactive elements." defaultOn />
        <Toggle label="Keyboard-first navigation" description="Expose all actions through visible shortcuts." defaultOn />
        <Toggle label="Screen reader hints" description="Announce inline changes and destructive actions." />
      </Panel>
      <Panel title="Presence">
        <Row label="Show my presence">
          <div className="flex items-center gap-2">
            <Presence status="online" showLabel /> <Btn variant="outline">Change</Btn>
          </div>
        </Row>
      </Panel>
    </div>
  );
}

/* ---- primitives local to this file ---- */
function Field({
  label,
  defaultValue,
  type = "text",
  full,
  textarea,
}: {
  label: string;
  defaultValue?: string;
  type?: string;
  full?: boolean;
  textarea?: boolean;
}) {
  return (
    <label className={`flex flex-col gap-1 ${full ? "col-span-2" : ""}`}>
      <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">{label}</span>
      {textarea ? (
        <textarea defaultValue={defaultValue} rows={3} className="rounded-md border border-border bg-background px-2.5 py-1.5 text-[13px] outline-none focus:border-primary/60" />
      ) : (
        <input type={type} defaultValue={defaultValue} className="h-8 rounded-md border border-border bg-background px-2.5 text-[13px] outline-none focus:border-primary/60" />
      )}
    </label>
  );
}
function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between border-b border-border/60 px-4 py-3 last:border-b-0">
      <div className="text-[13px]">{label}</div>
      <div>{children}</div>
    </div>
  );
}
function SegSelect({ options, value, onChange }: { options: string[]; value?: string; onChange?: (v: string) => void }) {
  const [v, setV] = useState(value ?? options[0]);
  useEffect(() => { if (value !== undefined) setV(value); }, [value]);
  return (
    <div className="flex rounded-md border border-border overflow-hidden">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => {
            setV(o);
            onChange?.(o);
          }}
          className={`h-7 px-2.5 text-[11.5px] font-medium ${v === o ? "bg-surface-2 text-foreground" : "text-muted-foreground hover:text-foreground"}`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}
function SelectInput({ options }: { options: string[] }) {
  return (
    <select className="h-8 rounded-md border border-border bg-background px-2 text-[12.5px]">
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}
function Toggle({ label, description, defaultOn }: { label: string; description?: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(!!defaultOn);
  return (
    <div className="flex items-start justify-between border-b border-border/60 px-4 py-3 last:border-b-0">
      <div>
        <div className="text-[13px] font-medium">{label}</div>
        {description && <div className="mt-0.5 text-[12px] text-muted-foreground">{description}</div>}
      </div>
      <button
        onClick={() => setOn((v) => !v)}
        className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${on ? "bg-primary" : "bg-surface-2"}`}
        aria-pressed={on}
      >
        <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-background transition-all ${on ? "left-4" : "left-0.5"}`} />
      </button>
    </div>
  );
}
function PrefMatrix({ rows, channels }: { rows: string[]; channels: string[] }) {
  return (
    <table className="w-full text-[12.5px]">
      <thead>
        <tr className="border-b border-border text-[11px] uppercase tracking-[0.06em] text-muted-foreground">
          <th className="px-4 py-2 text-left font-semibold">Event</th>
          {channels.map((c) => (
            <th key={c} className="px-2 py-2 text-center font-semibold">{c}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r} className="border-b border-border/60 last:border-b-0">
            <td className="px-4 py-2.5">{r}</td>
            {channels.map((c) => (
              <td key={c} className="px-2 py-2.5 text-center">
                <input type="checkbox" defaultChecked={c === "In-app"} className="h-3.5 w-3.5 accent-primary" />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}
