import { Btn } from "@/components/page";
import { AlertOctagon, RefreshCw, Home } from "lucide-react";

export default function Page() {
  return (
    <div className="flex min-h-full items-center justify-center px-6 py-16">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-destructive/30 bg-destructive/10 text-destructive">
          <AlertOctagon className="h-6 w-6" />
        </div>
        <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Error 500</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Something went wrong</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Our team has been notified. Please try again — if this keeps happening, check the system status.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Btn variant="outline" onClick={() => location.reload()}><RefreshCw className="h-3.5 w-3.5" /> Retry</Btn>
          <a href="/admin/health"><Btn variant="primary">System status</Btn></a>
          <a href="/"><Btn variant="outline"><Home className="h-3.5 w-3.5" /></Btn></a>
        </div>
      </div>
    </div>
  );
}
