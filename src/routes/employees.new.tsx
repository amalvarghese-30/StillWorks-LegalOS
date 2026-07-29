import { useNavigate } from "react-router-dom";
import { Wizard, Field, Input, Select } from "@/components/wizard";
import { pushToast } from "@/components/enterprise";

export default function NewEmployeePage() {
  const nav = useNavigate();
  return (
    <Wizard
      title="Provision a new employee"
      storageKey="new-employee"
      submitLabel="Send invite"
      onComplete={(d) => { pushToast({ title: "Invite sent", description: `${d.name ?? "New user"} · ${d.email ?? ""}`, tone: "success" }); nav("/employees"); }}
      steps={[
        { key: "profile", title: "Profile",
          validate: (d) => (!d.name ? "Full name is required" : !d.email ? "Email required" : null),
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Full name" required><Input value={data.name ?? ""} onChange={(e) => set({ name: e.target.value })} /></Field>
              <Field label="Work email" required><Input type="email" value={data.email ?? ""} onChange={(e) => set({ email: e.target.value })} /></Field>
              <Field label="Employee ID"><Input value={data.empid ?? ""} onChange={(e) => set({ empid: e.target.value })} placeholder="EMP-…" /></Field>
              <Field label="Phone"><Input value={data.phone ?? ""} onChange={(e) => set({ phone: e.target.value })} /></Field>
            </div>
          ),
        },
        { key: "org", title: "Organization",
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Department">
                <Select value={data.dept ?? ""} onChange={(e) => set({ dept: e.target.value })}>
                  <option>Litigation</option><option>Corporate</option><option>IP</option><option>Tax & Regulatory</option><option>Real Estate</option><option>Operations</option>
                </Select>
              </Field>
              <Field label="Designation"><Input value={data.designation ?? ""} onChange={(e) => set({ designation: e.target.value })} /></Field>
              <Field label="Reports to"><Input value={data.manager ?? ""} onChange={(e) => set({ manager: e.target.value })} /></Field>
              <Field label="Location"><Input value={data.location ?? ""} onChange={(e) => set({ location: e.target.value })} /></Field>
            </div>
          ),
        },
        { key: "access", title: "Access & role",
          content: ({ data, set }) => (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Role" required>
                <Select value={data.role ?? "lawyer"} onChange={(e) => set({ role: e.target.value })}>
                  <option value="super_admin">Super Admin</option>
                  <option value="admin">Administrator</option>
                  <option value="senior_lawyer">Senior Lawyer</option>
                  <option value="lawyer">Lawyer</option>
                  <option value="junior_lawyer">Junior Lawyer</option>
                  <option value="legal_associate">Legal Associate</option>
                  <option value="doc_executive">Doc Executive</option>
                  <option value="receptionist">Receptionist</option>
                  <option value="accountant">Accountant</option>
                </Select>
              </Field>
              <Field label="SSO provider">
                <Select value={data.sso ?? "google"} onChange={(e) => set({ sso: e.target.value })}>
                  <option value="google">Google Workspace</option>
                  <option value="microsoft">Microsoft Entra</option>
                  <option value="okta">Okta</option>
                  <option value="password">Password + MFA</option>
                </Select>
              </Field>
              <Field label="Effective from"><Input type="date" value={data.from ?? ""} onChange={(e) => set({ from: e.target.value })} /></Field>
              <Field label="Onboarding buddy"><Input value={data.buddy ?? ""} onChange={(e) => set({ buddy: e.target.value })} /></Field>
            </div>
          ),
        },
      ]}
    />
  );
}
