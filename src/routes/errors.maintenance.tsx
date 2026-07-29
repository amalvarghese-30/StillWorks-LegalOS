import { Btn } from "@/components/page";
import { Wrench } from "lucide-react";

export default function Page() {
  return (
    <div className="flex min-h-full items-center justify-center px-6 py-16">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-warning/30 bg-warning/10 text-warning">
          <Wrench className="h-6 w-6" />
        </div>
        <div className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">Maintenance</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">We'll be back shortly</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          The platform is undergoing scheduled maintenance. Expected completion: 02:45 IST.
        </p>
        <div className="mt-6 flex justify-center gap-2">
          <a href="/admin/health"><Btn variant="primary">Status page</Btn></a>
        </div>
      </div>
    </div>
  );
}
