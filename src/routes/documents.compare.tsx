import { PageHeader, Panel, Btn, Badge } from "@/components/page";

const LEFT = [
  "MOTION TO DISMISS",
  "In the matter of Kaur v. Meridian Holdings, C.S. 4128/2026",
  "1. The Plaintiff alleges breach of the Master Services Agreement dated 12 March 2024.",
  "2. The Defendant denies liability under Clause 14.2 and asserts limitation.",
  "3. The purported cause of action accrued outside the limitation period.",
  "4. Damages, if any, are capped per Clause 22 of the said Agreement.",
];
const RIGHT = [
  "MOTION TO DISMISS",
  "In the matter of Kaur v. Meridian Holdings Ltd, C.S. 4128/2026",
  "1. The Plaintiff alleges breach of the Master Services Agreement dated 12 March 2024.",
  "2. The Defendant denies liability under Clauses 14.2 and 14.3 and asserts limitation.",
  "3. The purported cause of action accrued outside the statutory limitation period of three years.",
  "4. Damages, if any, are capped per Clause 22 of the said Agreement.",
  "5. Costs be awarded to the Defendant.",
];

export default function ComparePage() {
  const max = Math.max(LEFT.length, RIGHT.length);
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Compare versions"
        breadcrumbs={[{ label: "Practice" }, { label: "Documents", to: "/documents" }, { label: "Compare" }]}
        meta={<><Badge tone="info">v3</Badge><Badge tone="primary">v4</Badge><Badge tone="warning">2 additions · 2 edits</Badge></>}
        actions={<><Btn variant="outline">Prev change</Btn><Btn variant="outline">Next change</Btn><Btn variant="primary">Accept v4</Btn></>}
      />
      <div className="grid min-h-0 flex-1 grid-cols-2 gap-0 overflow-hidden">
        {[
          { title: "v3 · A. Rao · 2 days ago", lines: LEFT, other: RIGHT },
          { title: "v4 · R. Mehta · 4 hr ago", lines: RIGHT, other: LEFT },
        ].map((side, si) => (
          <Panel key={si} title={side.title} className="!m-0 !rounded-none border-r border-border last:border-r-0">
            <ol className="font-mono text-[12px] leading-[1.55]">
              {Array.from({ length: max }).map((_, i) => {
                const line = side.lines[i] ?? "";
                const other = side.other[i] ?? "";
                let cls = "px-3 py-0.5";
                if (line && !other) cls += si === 1 ? " bg-success/10 text-success" : " bg-destructive/10 text-destructive line-through";
                else if (line !== other && line && other) cls += si === 1 ? " bg-warning/10" : " bg-warning/10";
                return (
                  <li key={i} className={cls}>
                    <span className="mr-3 inline-block w-6 text-right text-muted-foreground">{i + 1}</span>
                    {line || <span className="text-muted-foreground">—</span>}
                  </li>
                );
              })}
            </ol>
          </Panel>
        ))}
      </div>
    </div>
  );
}
