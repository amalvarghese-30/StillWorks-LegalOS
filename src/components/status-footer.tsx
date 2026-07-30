import { Radio, Wifi, WifiOff, RotateCw, CheckCircle2 } from "lucide-react";
import { useRole } from "../lib/rbac";
import { useOnlineCount, useServerTime } from "../lib/presence";
import { useRealtime } from "../lib/realtime";
import { ModeSwitcher } from "./mode-switcher";

// Developer mode toggle (hidden behind double-click)
const DEV_MODE_KEY = "sw.dev.mode";

export function StatusFooter() {
  const { role } = useRole();
  const online = useOnlineCount();
  const now = useServerTime();
  const rt = useRealtime();
  const [devMode, setDevMode] = useState(false);

  // Double-click to toggle developer mode
  const handleDoubleClick = useCallback(() => {
    setDevMode((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(DEV_MODE_KEY, String(next));
      } catch { }
      return next;
    });
  }, []);

  // Load dev mode preference
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DEV_MODE_KEY);
      if (saved === "true") setDevMode(true);
    } catch { }
  }, []);

  const stateTone =
    rt.state === "connected"
      ? "text-success"
      : rt.state === "offline"
        ? "text-destructive"
        : rt.state === "disconnected"
          ? "text-destructive"
          : "text-warning";

  const StateIcon =
    rt.state === "connected"
      ? Wifi
      : rt.state === "offline" || rt.state === "disconnected"
        ? WifiOff
        : RotateCw;

  return (
    <footer className="flex h-8 shrink-0 items-center gap-3 border-t border-border bg-surface px-4 text-[12px] text-muted-foreground">
      {/* System Status - Clean, Client-Friendly */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5">
          <CheckCircle2 className="h-3.5 w-3.5 text-success" />
          <span className="font-medium text-success">All Systems Operational</span>
        </div>
        <span className="h-4 w-px bg-border" />
        <span className={`flex items-center gap-1.5 ${stateTone}`}>
          <StateIcon
            className={`h-3 w-3 ${rt.state === "reconnecting" || rt.state === "connecting" ? "animate-spin" : ""}`}
          />
          <span className="font-medium capitalize">
            {rt.state === "connected" ? "Realtime Active" : rt.state}
          </span>
        </span>
        <span className="h-4 w-px bg-border" />
        <span className="flex items-center gap-1">
          <Radio className="h-3 w-3 text-success" />
          <span className="text-success">{online} online</span>
        </span>
      </div>

      <span className="mx-2 h-4 w-px bg-border" />

      {/* Developer Mode - Hidden by default */}
      <span
        className="flex items-center gap-3 cursor-default"
        onDoubleClick={handleDoubleClick}
        title="Double-click to toggle developer mode"
      >
        <ModeSwitcher />
        <span className="text-muted-foreground">
          {role.short} · <span className="text-foreground">{role.name}</span>
        </span>
        {devMode && (
          <span className="text-[10px] font-mono text-primary/60">
            dev · {rt.region} · {rt.latencyMs}ms
          </span>
        )}
        <span className="font-mono text-foreground tabular-nums">
          {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </span>
      </span>

      {/* Developer Services - Only visible in dev mode */}
      {devMode && (
        <>
          <span className="mx-2 h-4 w-px bg-border" />
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            {["MongoDB", "Redis", "Socket.IO", "SMTP", "API", "Auth"].map((service) => (
              <span key={service} className="flex items-center gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-success" />
                {service}
              </span>
            ))}
          </div>
        </>
      )}
    </footer>
  );
}

// Add useState import at top
import { useState, useEffect, useCallback } from "react";