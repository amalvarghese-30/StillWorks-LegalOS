import { Fragment } from "react";
import { Plus, Shield } from "lucide-react";
import { Badge, Btn, PageHeader, Panel } from "@/components/page";

const ROLES = ["Super Admin", "Admin", "Senior Lawyer", "Lawyer", "Junior Lawyer", "Doc Executive", "Receptionist", "Accountant"];

const MATRIX: { group: string; items: { key: string; label: string; allow: boolean[] }[] }[] = [
  { group: "Cases", items: [
    { key: "case.view",   label: "View cases",     allow: [true, true, true, true, true, true, false, false] },
    { key: "case.create", label: "Create cases",   allow: [true, true, true, true, false, false, false, false] },
    { key: "case.assign", label: "Assign cases",   allow: [true, true, true, false, false, false, false, false] },
    { key: "case.delete", label: "Delete cases",   allow: [true, false, false, false, false, false, false, false] },
    { key: "case.export", label: "Export cases",   allow: [true, true, true, false, false, false, false, true] },
  ]},
  { group: "Documents", items: [
    { key: "doc.view",     label: "View documents",   allow: [true, true, true, true, true, true, false, false] },
    { key: "doc.upload",   label: "Upload documents", allow: [true, true, true, true, true, true, false, false] },
    { key: "doc.approve",  label: "Approve documents",allow: [true, true, true, false, false, false, false, false] },
    { key: "doc.delete",   label: "Delete documents", allow: [true, true, false, false, false, false, false, false] },
    { key: "doc.download", label: "Download / export",allow: [true, true, true, true, false, true, false, true] },
  ]},
  { group: "Clients", items: [
    { key: "client.view",   label: "View clients",   allow: [true, true, true, true, true, false, true, true] },
    { key: "client.create", label: "Create clients", allow: [true, true, true, true, false, false, true, false] },
    { key: "client.pii",    label: "View sensitive PII",allow: [true, true, true, false, false, false, false, false] },
  ]},
  { group: "Finance", items: [
    { key: "fin.view",   label: "View invoices",     allow: [true, true, false, false, false, false, false, true] },
    { key: "fin.record", label: "Record payments",   allow: [true, true, false, false, false, false, false, true] },
    { key: "fin.export", label: "Export financials", allow: [true, true, false, false, false, false, false, true] },
  ]},
  { group: "Administration", items: [
    { key: "admin.users",  label: "Manage users",       allow: [true, true, false, false, false, false, false, false] },
    { key: "admin.roles",  label: "Manage roles",       allow: [true, false, false, false, false, false, false, false] },
    { key: "admin.audit",  label: "View audit log",     allow: [true, true, false, false, false, false, false, false] },
    { key: "admin.config", label: "Change firm config", allow: [true, false, false, false, false, false, false, false] },
  ]},
];

export default function RolesView() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Administration", to: "/administration" }, { label: "Roles & permissions" }]}
        title="Roles & permissions"
        description="8 roles · 47 permissions · last edit by Arvind Menon · 2h ago"
        actions={
          <>
            <Btn variant="default"><Shield className="h-3.5 w-3.5" />Simulate role</Btn>
            <Btn variant="primary"><Plus className="h-3.5 w-3.5" />New role</Btn>
          </>
        }
      />

      <div className="min-h-0 flex-1 overflow-auto p-4">
        <Panel title="Permission matrix">
          <div className="overflow-x-auto">
            <table className="w-full border-separate border-spacing-0 text-[12.5px]">
              <thead className="sticky top-0 z-10 bg-surface-2">
                <tr>
                  <th className="sticky left-0 z-20 border-b border-r border-border bg-surface-2 px-3 py-2 text-left text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                    Permission
                  </th>
                  {ROLES.map((r) => (
                    <th key={r} className="border-b border-border px-3 py-2 text-center text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
                      {r}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MATRIX.map((g) => (
                  <Fragment key={g.group}>
                    <tr>
                      <td colSpan={ROLES.length + 1} className="sticky left-0 border-b border-t border-border bg-surface px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
                        {g.group}
                      </td>
                    </tr>
                    {g.items.map((row) => (
                      <tr key={row.key} className="hover:bg-surface">
                        <td className="sticky left-0 z-10 border-b border-r border-border/60 bg-background px-3 py-2">
                          <div className="font-medium">{row.label}</div>
                          <div className="font-mono text-[10.5px] text-muted-foreground">{row.key}</div>
                        </td>
                        {row.allow.map((a, i) => (
                          <td key={i} className="border-b border-border/60 px-3 py-2 text-center">
                            {a ? (
                              <span className="inline-block h-2.5 w-2.5 rounded-sm bg-primary" />
                            ) : (
                              <span className="inline-block h-2.5 w-2.5 rounded-sm border border-border bg-surface-2" />
                            )}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between border-t border-border px-3 py-2 text-[11.5px]">
            <div className="flex items-center gap-3 text-muted-foreground">
              <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm bg-primary" /> Allowed</span>
              <span className="flex items-center gap-1.5"><span className="inline-block h-2.5 w-2.5 rounded-sm border border-border bg-surface-2" /> Denied</span>
            </div>
            <Badge tone="warning">Unsaved changes</Badge>
          </div>
        </Panel>
      </div>
    </div>
  );
}
