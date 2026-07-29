// src/routes/clients.new.tsx
import { useNavigate } from "react-router-dom";
import { Wizard, Field, Input, Select, Textarea } from "@/components/wizard";
import { useClients } from "@/lib/clients";
import { pushToast } from "@/components/enterprise";

export default function NewClientPage() {
  const nav = useNavigate();
  const { createClient, conflictCheck } = useClients();

  return (
    <Wizard
      title="Onboard a client"
      storageKey="new-client"
      submitLabel="Create client"
      onComplete={async (data) => {
        try {
          // Run conflict check
          const conflicts = await conflictCheck(data.name, data.email, data.phone);
          if (conflicts.length > 0) {
            const critical = conflicts.filter(c => c.severity === "critical");
            if (critical.length > 0) {
              const msg = `Potential conflict detected:\n${critical.map(c => `• ${c.clientName}: ${c.reason}`).join("\n")}`;
              if (!confirm(msg + "\n\nCreate client anyway?")) {
                return;
              }
            } else {
              const msg = `Potential conflicts found:\n${conflicts.map(c => `• ${c.clientName}: ${c.reason}`).join("\n")}`;
              if (!confirm(msg + "\n\nCreate client anyway?")) {
                return;
              }
            }
          }

          const newClient = await createClient({
            name: data.name,
            type: data.type || "individual",
            status: "active",
            industry: data.industry,
            owner: data.partner || "Priya Sharma",
            risk: data.risk || "Low",
            contacts: data.contact ? [{
              id: `c-${Date.now()}`,
              name: data.contact,
              role: data.designation || "Primary Contact",
              email: data.email || "",
              phone: data.phone || "",
              isPrimary: true,
              isBilling: false,
              isLegal: false,
            }] : [],
            address: {
              line1: data.address || "",
              line2: "",
              city: "",
              state: "",
              country: "India",
              pinCode: "",
              type: "registered",
            },
            taxInfo: {
              pan: data.pan,
              gst: data.gst,
              cin: data.cin,
            },
            notes: data.notes,
            relSince: new Date().getFullYear().toString(),
            tags: [],
          });

          pushToast({
            title: "Client created",
            description: `${newClient.name} · ${newClient.id}`,
            tone: "success"
          });
          nav(`/clients/${newClient.id}`);
        } catch (err) {
          pushToast({
            title: "Failed to create client",
            description: err instanceof Error ? err.message : "Unknown error",
            tone: "error"
          });
        }
      }}
      steps={[
        {
          key: "profile",
          title: "Profile",
          validate: (d) => (!d.name ? "Client name is required" : null),
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Entity name" required>
                <Input
                  value={data.name ?? ""}
                  onChange={(e) => set({ name: e.target.value })}
                  placeholder="Full legal name"
                />
              </Field>
              <Field label="Entity type">
                <Select
                  value={data.type ?? "individual"}
                  onChange={(e) => set({ type: e.target.value })}
                >
                  <option value="individual">Individual</option>
                  <option value="corporate">Private company</option>
                  <option value="corporate">Public company</option>
                  <option value="corporate">LLP</option>
                  <option value="government">Government</option>
                  <option value="trust">Trust</option>
                  <option value="society">Society</option>
                  <option value="builder">Builder / Developer</option>
                </Select>
              </Field>
              <Field label="Industry">
                <Input
                  value={data.industry ?? ""}
                  onChange={(e) => set({ industry: e.target.value })}
                  placeholder="e.g. FMCG, Technology"
                />
              </Field>
              <Field label="Risk rating">
                <Select
                  value={data.risk ?? "Low"}
                  onChange={(e) => set({ risk: e.target.value })}
                >
                  <option value="Low">Low</option>
                  <option value="Med">Medium</option>
                  <option value="High">High</option>
                </Select>
              </Field>
              <div className="col-span-2">
                <Field label="Address">
                  <Textarea
                    value={data.address ?? ""}
                    onChange={(e) => set({ address: e.target.value })}
                    placeholder="Registered office address"
                  />
                </Field>
              </div>
            </div>
          ),
        },
        {
          key: "kyc",
          title: "KYC & compliance",
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="PAN">
                <Input
                  value={data.pan ?? ""}
                  onChange={(e) => set({ pan: e.target.value.toUpperCase() })}
                  placeholder="AAAAA1234A"
                />
              </Field>
              <Field label="GSTIN">
                <Input
                  value={data.gst ?? ""}
                  onChange={(e) => set({ gst: e.target.value.toUpperCase() })}
                  placeholder="27AAAAA1234A1Z1"
                />
              </Field>
              <Field label="CIN / LLPIN">
                <Input
                  value={data.cin ?? ""}
                  onChange={(e) => set({ cin: e.target.value.toUpperCase() })}
                />
              </Field>
              <Field label="Incorporation date">
                <Input
                  type="date"
                  value={data.incorporationDate ?? ""}
                  onChange={(e) => set({ incorporationDate: e.target.value })}
                />
              </Field>
            </div>
          ),
        },
        {
          key: "contacts",
          title: "Primary contacts",
          optional: true,
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Contact name">
                <Input
                  value={data.contact ?? ""}
                  onChange={(e) => set({ contact: e.target.value })}
                />
              </Field>
              <Field label="Designation">
                <Input
                  value={data.designation ?? ""}
                  onChange={(e) => set({ designation: e.target.value })}
                />
              </Field>
              <Field label="Email">
                <Input
                  type="email"
                  value={data.email ?? ""}
                  onChange={(e) => set({ email: e.target.value })}
                />
              </Field>
              <Field label="Phone">
                <Input
                  value={data.phone ?? ""}
                  onChange={(e) => set({ phone: e.target.value })}
                  placeholder="+91 98765 43210"
                />
              </Field>
            </div>
          ),
        },
        {
          key: "engagement",
          title: "Engagement",
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Relationship partner">
                <Select
                  value={data.partner ?? ""}
                  onChange={(e) => set({ partner: e.target.value })}
                >
                  <option value="Priya Sharma">Priya Sharma</option>
                  <option value="Rohan Mehta">Rohan Mehta</option>
                  <option value="Anika Rao">Anika Rao</option>
                  <option value="Vikram Iyer">Vikram Iyer</option>
                </Select>
              </Field>
              <Field label="Default billing model">
                <Select
                  value={data.billing ?? "hourly"}
                  onChange={(e) => set({ billing: e.target.value })}
                >
                  <option value="hourly">Hourly</option>
                  <option value="fixed">Fixed fee</option>
                  <option value="retainer">Retainer</option>
                </Select>
              </Field>
              <div className="col-span-2">
                <Field label="Engagement notes">
                  <Textarea
                    value={data.notes ?? ""}
                    onChange={(e) => set({ notes: e.target.value })}
                    placeholder="Any special terms, fee arrangements, or important details"
                  />
                </Field>
              </div>
            </div>
          ),
        },
        {
          key: "review",
          title: "Review & create",
          description: "Confirm details. A client record will be created.",
          content: ({ data }) => (
            <div className="grid grid-cols-2 gap-3 text-[12.5px]">
              {Object.entries(data).map(([k, v]) => {
                // Skip empty values
                if (!v) return null;
                // Format keys nicely
                const label = k.charAt(0).toUpperCase() + k.slice(1).replace(/([A-Z])/g, ' $1');
                return (
                  <div key={k} className="rounded-md border border-border bg-background p-2">
                    <div className="text-[10.5px] font-mono uppercase text-muted-foreground">{label}</div>
                    <div className="mt-0.5 font-medium">{String(v)}</div>
                  </div>
                );
              })}
              {Object.keys(data).length === 0 && (
                <div className="col-span-2 text-muted-foreground">No details entered yet.</div>
              )}
            </div>
          ),
        },
      ]}
    />
  );
}