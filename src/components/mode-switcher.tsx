import { Focus, Maximize2, Rows3, Rows4 } from "lucide-react";
import { useMode, type ProductivityMode } from "../lib/mode";

const MODES: { key: ProductivityMode; label: string; icon: typeof Rows3; hint: string }[] = [
  { key: "default", label: "Default", icon: Rows3, hint: "Full chrome, comfortable spacing" },
  { key: "compact", label: "Compact", icon: Rows4, hint: "Denser rows, smaller paddings" },
  { key: "focus", label: "Focus", icon: Focus, hint: "Hide sidebar & dock" },
  { key: "zen", label: "Zen", icon: Maximize2, hint: "Full-bleed, chrome minimized" },
];

export function ModeSwitcher() {
  const { mode, setMode } = useMode();
  return (
    <div className="inline-flex items-center gap-0.5 rounded-md border border-border bg-surface p-0.5">
      {MODES.map((m) => {
        const Icon = m.icon;
        const active = mode === m.key;
        return (
          <button
            key={m.key}
            onClick={() => setMode(m.key)}
            title={`${m.label} — ${m.hint}`}
            className={`inline-flex h-6 items-center gap-1 rounded px-1.5 text-[11px] font-medium transition-colors ${active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground"}`}
          >
            <Icon className="h-3 w-3" />
            <span className="hidden lg:inline">{m.label}</span>
          </button>
        );
      })}
    </div>
  );
}
