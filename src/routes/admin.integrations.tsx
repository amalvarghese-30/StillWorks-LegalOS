import { CheckCircle2, Plug, Plus } from "lucide-react";
import { Badge, Btn, PageHeader, Panel } from "@/components/page";

const INTEGRATIONS = [
  { name: "Microsoft 365",       cat: "Email & Calendar", status: "Connected",    who: "Firm-wide · SSO",         updated: "2h ago" },
  { name: "Google Workspace",    cat: "Email & Calendar", status: "Not connected", who: "—",                       updated: "—" },
  { name: "Bombay HC · e-filing", cat: "Court filing",    status: "Connected",    who: "3 case types",             updated: "1d ago" },
  { name: "Sessions Court API",  cat: "Court filing",     status: "Connected",    who: "Bench: 2, 4, 7",           updated: "3d ago" },
  { name: "AWS S3",              cat: "Storage",          status: "Connected",    who: "ap-south-1 · KMS",         updated: "12h ago" },
  { name: "NAS · Firmshare",     cat: "Storage",          status: "Connected",    who: "10.14.1.20 · SMB",         updated: "5m ago" },
  { name: "Okta SAML",           cat: "SSO",              status: "Connected",    who: "42 seats",                 updated: "1w ago" },
  { name: "DocuSign",            cat: "Signatures",       status: "Connected",    who: "Envelope quota: 82/200",   updated: "6h ago" },
  { name: "Razorpay",            cat: "Payments",         status: "Not connected", who: "—",                       updated: "—" },
  { name: "Zoom",                cat: "Meetings",         status: "Connected",    who: "OAuth · firm-wide",        updated: "2d ago" },
  { name: "Slack",               cat: "Chat bridge",      status: "Error",        who: "Token expired",            updated: "4h ago" },
  { name: "Have I Been Pwned",   cat: "Security",         status: "Connected",    who: "Password check enabled",   updated: "—" },
];

function tone(s: string) {
  return s === "Connected" ? "success" : s === "Error" ? "danger" : "neutral";
}

export default function IntegrationsView() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Administration", to: "/administration" }, { label: "Integrations" }]}
        title="Integrations"
        description="12 available · 9 connected · 1 error"
        actions={<Btn variant="primary"><Plus className="h-3.5 w-3.5" />Browse marketplace</Btn>}
      />

      <div className="grid min-h-0 flex-1 grid-cols-3 gap-4 overflow-y-auto p-4">
        {INTEGRATIONS.map((i) => (
          <Panel key={i.name} title={<div className="flex items-center gap-2"><Plug className="h-3.5 w-3.5 text-muted-foreground" />{i.name}</div>}>
            <div className="flex flex-col gap-2 p-3 text-[12.5px]">
              <div className="flex items-center justify-between">
                <span className="text-muted-foreground">{i.cat}</span>
                <Badge tone={tone(i.status) as any}>{i.status}</Badge>
              </div>
              <div className="text-muted-foreground">{i.who}</div>
              <div className="mt-1 flex items-center justify-between border-t border-border pt-2 text-[11.5px]">
                <span className="text-muted-foreground">Updated {i.updated}</span>
                {i.status === "Connected" ? (
                  <Btn variant="ghost" size="sm">Configure</Btn>
                ) : i.status === "Error" ? (
                  <Btn variant="default" size="sm">Reconnect</Btn>
                ) : (
                  <Btn variant="primary" size="sm">Connect</Btn>
                )}
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
