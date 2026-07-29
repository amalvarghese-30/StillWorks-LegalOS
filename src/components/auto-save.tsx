import { Check, CloudOff, Loader2, RefreshCw, Wifi, WifiOff } from "lucide-react";

export type SaveState = "saving" | "saved" | "unsaved" | "offline" | "conflict";

export function AutoSaveIndicator({
  state,
  lastSavedAt,
}: {
  state: SaveState;
  lastSavedAt?: Date | null;
}) {
  const map: Record<SaveState, { icon: React.ElementType; label: string; tone: string }> = {
    saving: { icon: Loader2, label: "Saving…", tone: "text-info" },
    saved: {
      icon: Check,
      label: lastSavedAt
        ? `Saved · ${lastSavedAt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`
        : "Saved",
      tone: "text-success",
    },
    unsaved: { icon: RefreshCw, label: "Unsaved changes", tone: "text-warning" },
    offline: { icon: CloudOff, label: "Offline · will sync", tone: "text-muted-foreground" },
    conflict: { icon: WifiOff, label: "Conflict — resolve", tone: "text-destructive" },
  };
  const { icon: Icon, label, tone } = map[state];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[11.5px] ${tone}`}>
      <Icon className={`h-3 w-3 ${state === "saving" ? "animate-spin" : ""}`} />
      {label}
    </span>
  );
}

export function ConnectionPill({ online }: { online: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 text-[10.5px] font-medium ${
        online
          ? "border-success/30 bg-success/10 text-success"
          : "border-warning/30 bg-warning/10 text-warning"
      }`}
    >
      {online ? <Wifi className="h-2.5 w-2.5" /> : <WifiOff className="h-2.5 w-2.5" />}
      {online ? "Online" : "Offline"}
    </span>
  );
}
