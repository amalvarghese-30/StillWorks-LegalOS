import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Check, ChevronLeft, ChevronRight, Save } from "lucide-react";
import { Btn } from "./page";
import { pushToast } from "./enterprise";

export type WizardStep = {
  key: string;
  title: string;
  description?: string;
  content: (ctx: {
    data: Record<string, any>;
    set: (patch: Record<string, any>) => void;
  }) => ReactNode;
  validate?: (data: Record<string, any>) => string | null;
  optional?: boolean;
};

export function Wizard({
  steps,
  storageKey,
  onComplete,
  title,
  submitLabel = "Create",
}: {
  steps: WizardStep[];
  storageKey: string;
  onComplete: (data: Record<string, any>) => void;
  title: string;
  submitLabel?: string;
}) {
  const [current, setCurrent] = useState(0);
  const [data, setData] = useState<Record<string, any>>({});
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(`sw.wizard.${storageKey}`);
      if (raw) {
        const p = JSON.parse(raw);
        setData(p.data ?? {});
        setCurrent(p.current ?? 0);
      }
    } catch {}
  }, [storageKey]);

  const set = useCallback((patch: Record<string, any>) => setData((d) => ({ ...d, ...patch })), []);
  const saveDraft = useCallback(() => {
    try {
      localStorage.setItem(`sw.wizard.${storageKey}`, JSON.stringify({ data, current }));
    } catch {}
    pushToast({
      title: "Draft saved",
      description: "You can resume later from this device.",
      tone: "success",
    });
  }, [data, current, storageKey]);
  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(`sw.wizard.${storageKey}`);
    } catch {}
  }, [storageKey]);

  const step = steps[current];
  const isLast = current === steps.length - 1;

  const next = useCallback(() => {
    const err = step.validate?.(data) ?? null;
    setError(err);
    if (err) return;
    if (isLast) {
      onComplete(data);
      clearDraft();
      return;
    }
    setCurrent((c) => Math.min(steps.length - 1, c + 1));
  }, [step, data, isLast, onComplete, clearDraft, steps.length]);
  const back = useCallback(() => setCurrent((c) => Math.max(0, c - 1)), []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (
        (e.target as HTMLElement)?.tagName === "INPUT" ||
        (e.target as HTMLElement)?.tagName === "TEXTAREA"
      )
        return;
      if (e.altKey && e.key === "ArrowRight") {
        e.preventDefault();
        next();
      }
      if (e.altKey && e.key === "ArrowLeft") {
        e.preventDefault();
        back();
      }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [next, back]);

  const progress = useMemo(() => ((current + 1) / steps.length) * 100, [current, steps.length]);

  return (
    <div className="mx-auto flex h-full max-w-5xl flex-col gap-5 p-6">
      <header>
        <div className="text-[12px] font-mono font-semibold tracking-wide text-muted-foreground">
          Workflow
        </div>
        <h1 className="mt-1 text-[22px] font-bold tracking-tight">{title}</h1>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-2">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </header>

      <div className="grid min-h-0 flex-1 grid-cols-[240px_1fr] gap-5">
        <aside className="rounded-xl border border-border bg-white p-3">
          <ol className="space-y-0.5">
            {steps.map((s, i) => {
              const done = i < current;
              const active = i === current;
              return (
                <li key={s.key}>
                  <button
                    onClick={() => i <= current && setCurrent(i)}
                    disabled={i > current}
                    className={`flex w-full items-start gap-2.5 rounded-lg px-3 py-2 text-left text-[14px] transition-colors ${
                      active
                        ? "bg-primary/10 text-foreground"
                        : done
                          ? "text-foreground hover:bg-surface-2"
                          : "text-muted-foreground"
                    } ${i > current ? "cursor-not-allowed" : "cursor-pointer"}`}
                  >
                    <span
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold ${
                        done
                          ? "bg-success text-white"
                          : active
                            ? "bg-primary text-primary-foreground"
                            : "bg-surface-2 text-muted-foreground"
                      }`}
                    >
                      {done ? <Check className="h-3 w-3" /> : i + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <div className="truncate font-medium">{s.title}</div>
                      {s.optional && (
                        <div className="text-[11px] tracking-wide text-muted-foreground">
                          Optional
                        </div>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        <div className="flex min-h-0 flex-col rounded-xl border border-border bg-white">
          <div className="border-b border-border px-5 py-4">
            <div className="text-[16px] font-semibold">{step.title}</div>
            {step.description && (
              <div className="mt-0.5 text-[14px] text-muted-foreground">{step.description}</div>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto p-5">
            {step.content({ data, set })}
            {error && (
              <div className="mt-4 rounded-lg border border-destructive/30 bg-destructive/10 px-4 py-3 text-[14px] text-destructive">
                {error}
              </div>
            )}
          </div>
          <div className="flex items-center justify-between gap-2 border-t border-border px-5 py-4">
            <Btn variant="ghost" size="sm" onClick={saveDraft}>
              <Save className="h-3.5 w-3.5" /> Save draft
            </Btn>
            <div className="flex items-center gap-2">
              <Btn variant="outline" size="md" onClick={back} disabled={current === 0}>
                <ChevronLeft className="h-3.5 w-3.5" /> Back
              </Btn>
              <Btn variant="primary" size="md" onClick={next}>
                {isLast ? (
                  submitLabel
                ) : (
                  <>
                    Next <ChevronRight className="h-3.5 w-3.5" />
                  </>
                )}
              </Btn>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function Field({
  label,
  hint,
  error,
  children,
  required,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  required?: boolean;
}) {
  return (
    <label className="block">
      <div className="mb-1.5 flex items-center gap-1 text-[13px] font-medium text-muted-foreground">
        {label} {required && <span className="text-destructive">*</span>}
      </div>
      {children}
      {hint && !error && <div className="mt-1 text-[12px] text-muted-foreground">{hint}</div>}
      {error && <div className="mt-1 text-[12px] text-destructive">{error}</div>}
    </label>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`h-10 w-full rounded-lg border border-border bg-white px-3 text-[14px] outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground ${props.className ?? ""}`}
    />
  );
}
export function Textarea(props: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      {...props}
      className={`min-h-[80px] w-full rounded-lg border border-border bg-white px-3 py-2 text-[14px] outline-none transition-colors focus:border-primary/60 focus:ring-2 focus:ring-primary/20 placeholder:text-muted-foreground ${props.className ?? ""}`}
    />
  );
}
export function Select({ children, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={`h-10 w-full rounded-lg border border-border bg-white px-3 text-[14px] outline-none focus:border-primary/60 focus:ring-2 focus:ring-primary/20 ${props.className ?? ""}`}
    >
      {children}
    </select>
  );
}
