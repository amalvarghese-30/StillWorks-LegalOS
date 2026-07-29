import { useState } from "react";
import { Users, Check } from "lucide-react";
import { ROLES, useRole, type RoleKey } from "@/lib/rbac";

export function RoleSwitcher() {
  const { role, setRole } = useRole();
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-dashed border-border bg-surface px-2 text-[11.5px] font-medium text-muted-foreground transition-colors hover:border-primary/60 hover:text-foreground"
        title="Simulate role — developer mode"
      >
        <Users className="h-3 w-3" />
        <span className="hidden md:inline">Role:</span>
        <span className={`rounded px-1.5 py-0.5 text-[10.5px] font-semibold ${role.color}`}>
          {role.short}
        </span>
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-[calc(100%+6px)] z-40 w-[300px] overflow-hidden rounded-lg border border-border-strong bg-popover shadow-2xl">
            <div className="border-b border-border px-3 py-2 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
              Simulate role · developer mode
            </div>
            <ul className="max-h-[420px] overflow-y-auto py-1">
              {(Object.keys(ROLES) as RoleKey[]).map((k) => {
                const r = ROLES[k];
                const active = r.key === role.key;
                return (
                  <li key={k}>
                    <button
                      onClick={() => {
                        setRole(k);
                        setOpen(false);
                      }}
                      className={`flex w-full items-start gap-2 px-3 py-2 text-left transition-colors hover:bg-accent ${active ? "bg-accent/60" : ""}`}
                    >
                      <span className={`mt-0.5 h-2 w-2 rounded-full ${r.color.split(" ")[0]}`} />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-1.5">
                          <span className="text-[12.5px] font-semibold">{r.name}</span>
                          {active && <Check className="h-3 w-3 text-success" />}
                        </span>
                        <span className="mt-0.5 block text-[11px] text-muted-foreground">
                          {r.description}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="border-t border-border px-3 py-2 text-[10.5px] text-muted-foreground">
              Frontend simulation only · no backend changes.
            </div>
          </div>
        </>
      )}
    </div>
  );
}
