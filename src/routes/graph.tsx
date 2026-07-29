import { useState } from "react";
import { PageHeader, Panel, Btn, Badge } from "@/components/page";
import { RelationshipGraph, type GraphNode, type GraphEdge } from "@/components/graph";

const NODES: GraphNode[] = [
  { id: "cl-northwind", label: "Northwind Co.", type: "client", x: 140, y: 260 },
  { id: "cs-2041", label: "CS-2041", type: "case", x: 380, y: 180 },
  { id: "cs-2077", label: "CS-2077", type: "case", x: 380, y: 340 },
  { id: "emp-priya", label: "P. Kaur", type: "employee", x: 620, y: 100 },
  { id: "emp-rohan", label: "R. Mehta", type: "employee", x: 620, y: 220 },
  { id: "doc-motion", label: "Motion v4", type: "document", x: 620, y: 340 },
  { id: "task-t42", label: "T-8398", type: "task", x: 620, y: 460 },
  { id: "hr-aug04", label: "Aug 04 Hearing", type: "hearing", x: 780, y: 180 },
  { id: "tk-1204", label: "TCK-1204", type: "ticket", x: 780, y: 400 },
];
const EDGES: GraphEdge[] = [
  { from: "cl-northwind", to: "cs-2041", label: "matter" },
  { from: "cl-northwind", to: "cs-2077", label: "matter" },
  { from: "cs-2041", to: "emp-priya", label: "lead" },
  { from: "cs-2041", to: "emp-rohan", label: "second" },
  { from: "cs-2041", to: "doc-motion", label: "filing" },
  { from: "cs-2041", to: "task-t42", label: "task" },
  { from: "cs-2041", to: "hr-aug04", label: "scheduled" },
  { from: "cs-2077", to: "tk-1204", label: "raised" },
];

export default function GraphPage() {
  const [focus, setFocus] = useState<string | null>(null);
  const node = NODES.find((n) => n.id === focus);
  return (
    <div className="flex h-full flex-col">
      <PageHeader
        title="Relationship graph"
        breadcrumbs={[{ label: "Insights" }, { label: "Graph" }]}
        actions={<><Btn variant="outline">Filter types</Btn><Btn variant="outline">Export SVG</Btn></>}
      />
      <div className="grid min-h-0 flex-1 grid-cols-[1fr_320px] gap-0">
        <div className="min-h-0 overflow-hidden bg-background">
          <RelationshipGraph nodes={NODES} edges={EDGES} onNodeClick={(n) => setFocus(n.id)} />
        </div>
        <Panel title="Node inspector" className="!m-0 !rounded-none border-l border-border">
          {node ? (
            <div className="space-y-2 p-3 text-[12.5px]">
              <div className="text-[10.5px] font-mono uppercase text-muted-foreground">{node.type}</div>
              <div className="text-[15px] font-semibold">{node.label}</div>
              <Badge tone="info">{EDGES.filter((e) => e.from === node.id || e.to === node.id).length} connections</Badge>
              <ul className="mt-3 space-y-1 text-[12px]">
                {EDGES.filter((e) => e.from === node.id || e.to === node.id).map((e, i) => {
                  const other = NODES.find((n) => n.id === (e.from === node.id ? e.to : e.from));
                  return <li key={i} className="rounded border border-border px-2 py-1"><span className="text-muted-foreground">{e.label}</span> · {other?.label}</li>;
                })}
              </ul>
            </div>
          ) : (
            <div className="p-3 text-[12.5px] text-muted-foreground">Click any node to inspect its relationships.</div>
          )}
        </Panel>
      </div>
    </div>
  );
}
