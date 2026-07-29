import { useNavigate } from "react-router-dom";
import { Wizard, Field, Input, Textarea, Select } from "@/components/wizard";
import { pushToast } from "@/components/enterprise";

export default function NewCasePage() {
  const nav = useNavigate();
  return (
    <Wizard
      title="Open a new matter"
      storageKey="new-case"
      submitLabel="Open matter"
      onComplete={(data) => {
        pushToast({ title: "Matter opened", description: `${data.title ?? "New case"} · CS-${Math.floor(2000 + Math.random() * 999)}`, tone: "success" });
        nav("/cases");
      }}
      steps={[
        {
          key: "basics",
          title: "Matter basics",
          description: "Identify the matter, client, and jurisdiction.",
          validate: (d) => (!d.title ? "Matter title is required" : !d.client ? "Select a client" : null),
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Matter title" required><Input value={data.title ?? ""} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Kaur v. Meridian Holdings" /></Field>
              <Field label="Client" required>
                <Select value={data.client ?? ""} onChange={(e) => set({ client: e.target.value })}>
                  <option value="">Select client…</option>
                  <option>Northwind Trading Co.</option>
                  <option>Aeon Labs</option>
                  <option>Astra Holdings</option>
                </Select>
              </Field>
              <Field label="Practice area">
                <Select value={data.practice ?? ""} onChange={(e) => set({ practice: e.target.value })}>
                  <option>Litigation</option><option>Corporate</option><option>IP</option><option>Tax & Regulatory</option><option>Real Estate</option>
                </Select>
              </Field>
              <Field label="Jurisdiction">
                <Select value={data.jurisdiction ?? ""} onChange={(e) => set({ jurisdiction: e.target.value })}>
                  <option>Bombay HC</option><option>Delhi HC</option><option>Supreme Court</option><option>NCLT Mumbai</option>
                </Select>
              </Field>
              <Field label="Case number (if any)"><Input value={data.number ?? ""} onChange={(e) => set({ number: e.target.value })} placeholder="C.S. 4128/2026" /></Field>
              <Field label="Value at stake"><Input value={data.value ?? ""} onChange={(e) => set({ value: e.target.value })} placeholder="₹" /></Field>
              <div className="col-span-2"><Field label="Brief description"><Textarea value={data.desc ?? ""} onChange={(e) => set({ desc: e.target.value })} /></Field></div>
            </div>
          ),
        },
        {
          key: "conflict",
          title: "Conflict check",
          description: "Run a structured conflict check across parties and related entities.",
          content: ({ data, set }) => (
            <div className="space-y-3">
              <Field label="Opposing party"><Input value={data.opposing ?? ""} onChange={(e) => set({ opposing: e.target.value })} /></Field>
              <Field label="Related parties (comma separated)"><Input value={data.related ?? ""} onChange={(e) => set({ related: e.target.value })} placeholder="Directors, affiliates, guarantors…" /></Field>
              <div className="rounded-md border border-success/30 bg-success/5 p-3 text-[12.5px] text-success">
                No conflicts detected across 384 active and 2,104 archived matters.
              </div>
            </div>
          ),
        },
        {
          key: "team",
          title: "Assign team",
          description: "Add the lead partner and case team.",
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Lead partner" required>
                <Select value={data.lead ?? ""} onChange={(e) => set({ lead: e.target.value })}>
                  <option value="">Select…</option>
                  <option>Priya Kaur</option><option>Rohan Mehta</option><option>Anika Rao</option><option>Vikas Iyer</option>
                </Select>
              </Field>
              <Field label="Second chair">
                <Select value={data.second ?? ""} onChange={(e) => set({ second: e.target.value })}>
                  <option value="">Optional…</option>
                  <option>Meera Joshi</option><option>Rahul Shah</option><option>Suman Das</option>
                </Select>
              </Field>
              <Field label="Case team (multi)"><Input value={data.team ?? ""} onChange={(e) => set({ team: e.target.value })} placeholder="Add associates by name…" /></Field>
              <Field label="External counsel"><Input value={data.external ?? ""} onChange={(e) => set({ external: e.target.value })} /></Field>
            </div>
          ),
        },
        {
          key: "billing",
          title: "Billing",
          optional: true,
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Billing model">
                <Select value={data.billing ?? "hourly"} onChange={(e) => set({ billing: e.target.value })}>
                  <option value="hourly">Hourly</option><option value="fixed">Fixed fee</option><option value="retainer">Retainer</option><option value="contingent">Contingent</option>
                </Select>
              </Field>
              <Field label="Rate / fee"><Input value={data.rate ?? ""} onChange={(e) => set({ rate: e.target.value })} placeholder="₹ per hour" /></Field>
              <Field label="Retainer amount"><Input value={data.retainer ?? ""} onChange={(e) => set({ retainer: e.target.value })} /></Field>
              <Field label="Budget cap"><Input value={data.cap ?? ""} onChange={(e) => set({ cap: e.target.value })} /></Field>
            </div>
          ),
        },
        {
          key: "review",
          title: "Review & open",
          description: "Confirm details. A folder, task board, and audit entry will be created.",
          content: ({ data }) => (
            <div className="grid grid-cols-2 gap-3 text-[12.5px]">
              {Object.entries(data).map(([k, v]) => (
                <div key={k} className="rounded-md border border-border bg-background p-2">
                  <div className="text-[10.5px] font-mono uppercase text-muted-foreground">{k}</div>
                  <div className="mt-0.5 font-medium">{String(v) || "—"}</div>
                </div>
              ))}
              {Object.keys(data).length === 0 && <div className="col-span-2 text-muted-foreground">Nothing captured yet.</div>}
            </div>
          ),
        },
      ]}
    />
  );
}
