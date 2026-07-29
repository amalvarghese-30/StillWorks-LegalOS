import { Link } from "react-router-dom";
import { Printer, FileText, Briefcase, Users, CheckSquare, ShieldCheck, HardDrive } from "lucide-react";

const LAYOUTS = [
  { icon: Briefcase, title: "Case brief",       body: "Cover, matter summary, hearings, tasks, key documents.", to: "/print/case/CS-2041" },
  { icon: Users,     title: "Client file",      body: "Corporate snapshot, matter list, invoices, contacts.",   to: "/print/case/CS-2041" },
  { icon: CheckSquare, title: "Task worksheet", body: "Task detail with checklist and dependencies.",            to: "/print/case/CS-2041" },
  { icon: Users,     title: "Employee profile", body: "HR-ready profile with role, permissions and workload.",  to: "/print/case/CS-2041" },
  { icon: ShieldCheck, title: "Audit report",   body: "Filtered audit log with cryptographic verification.",    to: "/print/case/CS-2041" },
  { icon: FileText,  title: "Document cover",   body: "Document cover sheet with version and reviewers.",       to: "/print/case/CS-2041" },
  { icon: HardDrive, title: "Storage inventory",body: "Directory listing with sizes and owners.",               to: "/print/case/CS-2041" },
];

export default function PrintCenterPage() {
  return (
    <div className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-6 p-8">
      <header className="flex items-center gap-3 border-b border-border pb-4">
        <span className="flex h-9 w-9 items-center justify-center rounded-md bg-primary/15 text-primary">
          <Printer className="h-4.5 w-4.5" />
        </span>
        <div>
          <h1 className="text-[18px] font-semibold tracking-tight">Print Center</h1>
          <p className="text-[13px] text-muted-foreground">
            Every layout below opens in a paper-optimized view. Use your browser's print dialog to save PDF or send to a printer.
          </p>
        </div>
      </header>
      <div className="grid grid-cols-2 gap-3">
        {LAYOUTS.map((l) => (
          <Link
            key={l.title}
            to={l.to}
            className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4 transition-colors hover:border-border-strong hover:bg-accent/40"
          >
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-primary/15 text-primary">
              <l.icon className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <div className="text-[13px] font-semibold">{l.title}</div>
              <div className="mt-0.5 text-[12px] text-muted-foreground">{l.body}</div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
