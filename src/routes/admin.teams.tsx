import { Plus } from "lucide-react";
import { AvatarStack, Badge, Btn, PageHeader, Panel } from "@/components/page";

const TEAMS = [
  { name: "Kaur v. Meridian · Pod",  purpose: "Trial-ready core team",       lead: "Priya Sharma", members: ["Priya Sharma", "Rohan Mehta", "Anika Rao", "Meera Nair"] },
  { name: "Aeon Labs · IP Squad",    purpose: "Patent portfolio & disputes", lead: "Anika Rao",    members: ["Anika Rao", "Ishaan Kapoor", "Priya Sharma"] },
  { name: "Northwind · Advisory",    purpose: "Series B, contracts, comp.",  lead: "Vikram Iyer",  members: ["Vikram Iyer", "Aditi R.", "Sneha Kapoor"] },
  { name: "Compliance Council",      purpose: "Firm-wide DPDP & SOC 2",      lead: "Sneha Kapoor", members: ["Sneha Kapoor", "Arvind Menon", "Suresh Iyengar"] },
  { name: "Ops · Documentation",     purpose: "Filing, notarization, ops",   lead: "Sunita B.",    members: ["Sunita B.", "Meera Nair", "Devika Bhat", "Farah Sheikh"] },
  { name: "Rapid Response",          purpose: "Injunctions & urgent filings",lead: "Priya Sharma", members: ["Priya Sharma", "Rohan Mehta", "Nikhil Sharma"] },
];

export default function TeamsView() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Administration", to: "/administration" }, { label: "Teams" }]}
        title="Teams"
        description="6 teams · cross-departmental collaboration units"
        actions={<Btn variant="primary"><Plus className="h-3.5 w-3.5" />New team</Btn>}
      />

      <div className="grid min-h-0 flex-1 grid-cols-2 gap-4 overflow-y-auto p-4">
        {TEAMS.map((t) => (
          <Panel key={t.name} title={<div className="flex items-center gap-2">{t.name}<Badge>{t.members.length}</Badge></div>} action={<Btn variant="ghost" size="sm">Manage</Btn>}>
            <div className="p-3">
              <div className="text-[12.5px] text-muted-foreground">{t.purpose}</div>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Lead</div>
                  <div className="mt-0.5 text-[13px] font-medium">{t.lead}</div>
                </div>
                <div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">Members</div>
                  <div className="mt-0.5"><AvatarStack names={t.members} max={5} /></div>
                </div>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
