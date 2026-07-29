import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

export function SplitView({
  left,
  right,
  initial = 60,
  min = 20,
  max = 80,
  storageKey,
}: {
  left: ReactNode;
  right: ReactNode;
  initial?: number;
  min?: number;
  max?: number;
  storageKey?: string;
}) {
  const [ratio, setRatio] = useState(initial);
  const containerRef = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);

  useEffect(() => {
    if (!storageKey) return;
    try {
      const v = localStorage.getItem(`sw.split.${storageKey}`);
      if (v) setRatio(Math.max(min, Math.min(max, Number(v))));
    } catch {}
  }, [storageKey, min, max]);
  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(`sw.split.${storageKey}`, String(ratio));
    } catch {}
  }, [ratio, storageKey]);

  const onMove = useCallback(
    (e: MouseEvent) => {
      if (!dragging.current || !containerRef.current) return;
      const rect = containerRef.current.getBoundingClientRect();
      const pct = ((e.clientX - rect.left) / rect.width) * 100;
      setRatio(Math.max(min, Math.min(max, pct)));
    },
    [min, max],
  );
  const onUp = useCallback(() => {
    dragging.current = false;
  }, []);

  useEffect(() => {
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseup", onUp);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("mouseup", onUp);
    };
  }, [onMove, onUp]);

  return (
    <div ref={containerRef} className="flex h-full min-h-0 w-full max-md:flex-col">
      <div className="min-w-0 overflow-auto max-md:w-full" style={{ width: `${ratio}%` }}>
        {left}
      </div>
      <div
        role="separator"
        aria-orientation="vertical"
        onMouseDown={() => {
          dragging.current = true;
        }}
        className="w-1 shrink-0 cursor-col-resize bg-border transition-colors hover:bg-primary/60 max-md:hidden"
      />
      <div className="min-w-0 flex-1 overflow-auto border-t border-border md:border-t-0">
        {right}
      </div>
    </div>
  );
}
