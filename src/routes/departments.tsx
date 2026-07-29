import { Plus } from "lucide-react";
import { AvatarStack, Badge, Btn, PageHeader, Panel } from "@/components/page";

const DEPTS = [
  { name: "Litigation",   head: "Priya Sharma",    people: 14, cases: 42, load: 82, members: ["Priya Sharma", "Rohan Mehta", "Nikhil Sharma", "Kabir Shah"] },
  { name: "IP",           head: "Anika Rao",       people: 6,  cases: 18, load: 91, members: ["Anika Rao", "Ishaan Kapoor", "Meena D."] },
  { name: "Corporate",    head: "Vikram Iyer",     people: 8,  cases: 24, load: 68, members: ["Vikram Iyer", "Aditi R.", "Suhana Q.", "Karan M."] },
  { name: "Compliance",   head: "Sneha Kapoor",    people: 4,  cases: 11, load: 55, members: ["Sneha Kapoor", "Rakesh Rathod"] },
  { name: "Operations",   head: "Sunita B.",       people: 7,  cases: 0,  load: 74, members: ["Sunita B.", "Meera Nair", "Devika Bhat", "Farah Sheikh"] },
  { name: "Finance",      head: "Suresh Iyengar",  people: 3,  cases: 0,  load: 60, members: ["Suresh Iyengar", "Ravi P."] },
  { name: "Front office", head: "Farah Sheikh",    people: 2,  cases: 0,  load: 40, members: ["Farah Sheikh"] },
  { name: "Executive",    head: "Arvind Menon",    people: 3,  cases: 5,  load: 30, members: ["Arvind Menon"] },
];

function tone(l: number) {
  if (l >= 90) return "bg-destructive";
  if (l >= 80) return "bg-warning";
  return "bg-primary";
}

export default function Departments() {
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        breadcrumbs={[{ label: "Manage" }, { label: "Departments" }]}
        title="Departments"
        description="8 departments · 47 people · 100 active matters"
        actions={<Btn variant="primary"><Plus className="h-3.5 w-3.5" />New department</Btn>}
      />

      <div className="grid min-h-0 flex-1 grid-cols-3 gap-4 overflow-y-auto p-4">
        {DEPTS.map((d) => (
          <Panel key={d.name} title={<div className="flex items-center gap-2"><span>{d.name}</span><Badge>{d.people}</Badge></div>} action={<Btn variant="ghost" size="sm">Manage</Btn>}>
            <div className="p-3">
              <div className="text-[11.5px] text-muted-foreground">Head</div>
              <div className="text-[13px] font-medium">{d.head}</div>

              <div className="mt-3 grid grid-cols-3 gap-px overflow-hidden rounded-md border border-border bg-border text-center">
                <div className="bg-surface py-2"><div className="text-[16px] font-semibold tabular-nums">{d.people}</div><div className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground">People</div></div>
                <div className="bg-surface py-2"><div className="text-[16px] font-semibold tabular-nums">{d.cases}</div><div className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground">Cases</div></div>
                <div className="bg-surface py-2"><div className="text-[16px] font-semibold tabular-nums">{d.load}%</div><div className="text-[10px] uppercase tracking-[0.06em] text-muted-foreground">Load</div></div>
              </div>

              <div className="mt-3">
                <div className="mb-1 flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Utilization</span><span className="font-mono">{d.load}%</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
                  <div className={`h-full ${tone(d.load)}`} style={{ width: `${d.load}%` }} />
                </div>
              </div>

              <div className="mt-3 flex items-center justify-between">
                <AvatarStack names={d.members} max={4} />
                <button className="text-[11.5px] font-medium text-primary hover:underline">View team</button>
              </div>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
