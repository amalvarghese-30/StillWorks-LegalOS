import { useMemo, useState } from "react";

export type GraphNode = { id: string; label: string; type: string; x: number; y: number };
export type GraphEdge = { from: string; to: string; label?: string };

const TYPE_COLOR: Record<string, string> = {
  client: "hsl(var(--primary))",
  case: "hsl(var(--info))",
  task: "hsl(var(--success))",
  document: "hsl(var(--warning))",
  employee: "hsl(var(--secondary))",
  hearing: "hsl(var(--destructive))",
  ticket: "hsl(var(--muted-foreground))",
};

export function RelationshipGraph({
  nodes,
  edges,
  onNodeClick,
  width = 900,
  height = 520,
}: {
  nodes: GraphNode[];
  edges: GraphEdge[];
  onNodeClick?: (n: GraphNode) => void;
  width?: number;
  height?: number;
}) {
  const [hover, setHover] = useState<string | null>(null);
  const map = useMemo(() => Object.fromEntries(nodes.map((n) => [n.id, n])), [nodes]);
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="h-full w-full">
      <defs>
        <marker
          id="arrow"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="hsl(var(--border-strong))" />
        </marker>
      </defs>
      {edges.map((e, i) => {
        const a = map[e.from];
        const b = map[e.to];
        if (!a || !b) return null;
        const active = hover === e.from || hover === e.to;
        return (
          <g key={i}>
            <line
              x1={a.x}
              y1={a.y}
              x2={b.x}
              y2={b.y}
              stroke={active ? "hsl(var(--primary))" : "hsl(var(--border-strong))"}
              strokeWidth={active ? 1.5 : 1}
              markerEnd="url(#arrow)"
              opacity={active ? 1 : 0.55}
            />
            {e.label && (
              <text
                x={(a.x + b.x) / 2}
                y={(a.y + b.y) / 2 - 4}
                fontSize={9}
                fill="hsl(var(--muted-foreground))"
                textAnchor="middle"
              >
                {e.label}
              </text>
            )}
          </g>
        );
      })}
      {nodes.map((n) => {
        const color = TYPE_COLOR[n.type] ?? "hsl(var(--muted-foreground))";
        const isHover = hover === n.id;
        return (
          <g
            key={n.id}
            transform={`translate(${n.x}, ${n.y})`}
            className="cursor-pointer"
            onMouseEnter={() => setHover(n.id)}
            onMouseLeave={() => setHover((h) => (h === n.id ? null : h))}
            onClick={() => onNodeClick?.(n)}
          >
            <circle r={isHover ? 22 : 18} fill={color} opacity={0.15} />
            <circle
              r={isHover ? 10 : 8}
              fill={color}
              stroke="hsl(var(--background))"
              strokeWidth={2}
            />
            <text y={30} fontSize={11} textAnchor="middle" fill="hsl(var(--foreground))">
              {n.label}
            </text>
            <text y={44} fontSize={9} textAnchor="middle" fill="hsl(var(--muted-foreground))">
              {n.type}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
