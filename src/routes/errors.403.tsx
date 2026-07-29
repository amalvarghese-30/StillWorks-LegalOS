import { Btn } from "@/components/page";
import { ShieldOff, Home, ArrowLeft } from "lucide-react";

export default function Page() {
  return (
    <div className="flex min-h-full items-center justify-center px-6 py-16">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-surface text-muted-foreground">
          <ShieldOff className="h-6 w-6" />
        </div>
        <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Error 403</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Access denied</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your role does not include permission for this resource. Contact an administrator if you believe this is a mistake.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <Btn variant="outline" onClick={() => history.back()}><ArrowLeft className="h-3.5 w-3.5" /> Go back</Btn>
          <a href="/"><Btn variant="primary"><Home className="h-3.5 w-3.5" /> Dashboard</Btn></a>
        </div>
      </div>
    </div>
  );
}
