import { Radio, Wifi, WifiOff, RotateCw } from "lucide-react";
import { useRole } from "../lib/rbac";
import { useOnlineCount, useServerTime } from "../lib/presence";
import { useRealtime } from "../lib/realtime";
import { ModeSwitcher } from "./mode-switcher";

type Service = { key: string; label: string; status: "ok" | "degraded" | "down" };

const SERVICES: Service[] = [
  { key: "mongo", label: "MongoDB", status: "ok" },
  { key: "redis", label: "Redis", status: "ok" },
  { key: "socket", label: "Socket.IO", status: "ok" },
  { key: "smtp", label: "SMTP", status: "ok" },
  { key: "nas", label: "NAS", status: "degraded" },
  { key: "api", label: "API", status: "ok" },
  { key: "auth", label: "Auth", status: "ok" },
];

const dot: Record<Service["status"], string> = {
  ok: "bg-success",
  degraded: "bg-warning",
  down: "bg-destructive",
};

export function StatusFooter() {
  const { role } = useRole();
  const online = useOnlineCount();
  const now = useServerTime();
  const rt = useRealtime();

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
    <footer className="flex h-7 shrink-0 items-center gap-3 border-t border-border bg-surface px-3 text-[11px] text-muted-foreground">
      <div className="flex items-center gap-2.5 overflow-x-auto">
        {SERVICES.map((s) => (
          <span
            key={s.key}
            className="inline-flex items-center gap-1.5"
            title={`${s.label} · ${s.status}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${dot[s.status]}`} />
            <span className="font-medium text-foreground/80">{s.label}</span>
          </span>
        ))}
      </div>
      <span className="mx-2 h-3 w-px bg-border" />
      <span
        className={`inline-flex items-center gap-1 ${stateTone}`}
        title={`Socket.IO ${rt.state} · ${rt.region} · ${rt.socketId}`}
      >
        <StateIcon
          className={`h-3 w-3 ${rt.state === "reconnecting" || rt.state === "connecting" ? "animate-spin" : ""}`}
        />
        <span className="font-medium capitalize">{rt.state}</span>
        <span className="ml-1 hidden font-mono tabular-nums text-muted-foreground md:inline">
          {rt.latencyMs}ms
        </span>
        <span className="ml-1 hidden text-muted-foreground lg:inline">· {rt.region}</span>
      </span>
      <span className="hidden items-center gap-1 text-success xl:inline-flex">
        <Radio className="h-3 w-3" /> Realtime
      </span>
      <span className="ml-auto flex items-center gap-3">
        <ModeSwitcher />
        <span>
          Priya Sharma · <span className="text-foreground">{role.name}</span>
        </span>
        <span className="hidden md:inline">
          env <span className="font-mono text-foreground">prod</span>
        </span>
        <span className="hidden md:inline">
          v<span className="font-mono text-foreground">3.4.0</span> · build{" "}
          <span className="font-mono text-foreground">#2140</span>
        </span>
        <span className="hidden lg:inline">{online} online</span>
        <span className="font-mono text-foreground tabular-nums">
          {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
        </span>
      </span>
    </footer>
  );
}
