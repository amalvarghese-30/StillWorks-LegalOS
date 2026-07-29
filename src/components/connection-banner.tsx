import { useEffect, useState } from "react";
import { WifiOff, RotateCw } from "lucide-react";
import { useRealtime } from "../lib/realtime";

/** Slim reconnect / offline banner shown across the top of the shell. */
export function ConnectionBanner() {
  const { state, queued, reconnect } = useRealtime();
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    if (state === "connected") setDismissed(false);
  }, [state]);

  if (state === "connected" || dismissed) return null;

  if (state === "reconnecting" || state === "connecting") {
    return (
      <div className="flex h-7 shrink-0 items-center gap-2 border-b border-border bg-info/10 px-4 text-[12px] text-info">
        <RotateCw className="h-3 w-3 animate-spin" />
        <span className="font-medium">
          {state === "connecting" ? "Connecting to realtime service…" : "Reconnecting…"}
        </span>
        <span className="text-info/80">
          Your changes will sync as soon as the connection returns.
        </span>
      </div>
    );
  }

  return (
    <div className="flex h-7 shrink-0 items-center gap-2 border-b border-border bg-warning/10 px-4 text-[12px] text-warning">
      <WifiOff className="h-3 w-3" />
      <span className="font-medium">
        {state === "offline" ? "You're offline." : "Realtime disconnected."}
      </span>
      <span className="text-warning/80">
        {queued > 0
          ? `${queued} message${queued === 1 ? "" : "s"} queued.`
          : "Changes will queue and retry automatically."}
      </span>
      <button
        onClick={reconnect}
        className="ml-auto h-5 rounded border border-warning/40 bg-warning/10 px-2 text-[11px] font-semibold text-warning hover:bg-warning/20"
      >
        Reconnect now
      </button>
      <button
        onClick={() => setDismissed(true)}
        className="h-5 rounded px-2 text-[11px] text-warning hover:bg-warning/20"
      >
        Dismiss
      </button>
    </div>
  );
}
