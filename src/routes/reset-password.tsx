import { Link } from "react-router-dom";
import { Scale, CheckCircle2 } from "lucide-react";

const CHECKS = [
  "Minimum 12 characters",
  "One uppercase and one lowercase letter",
  "One number and one symbol",
  "Not among the last 5 used passwords",
  "Not present in known breach database (HIBP)",
];

export default function ResetPassword() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 text-foreground">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-primary"><Scale className="h-4 w-4" /></div>
          <span className="text-[14px] font-semibold tracking-tight">StillWorks LegalOS</span>
        </div>
        <h1 className="text-[20px] font-semibold tracking-tight">Set a new password</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">Choose a strong password you haven't used before.</p>

        <form className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">New password</label>
            <input type="password" className="h-9 w-full rounded-md border border-border bg-surface px-2.5 text-[13px] focus:border-primary focus:outline-none" />
          </div>
          <div>
            <label className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">Confirm password</label>
            <input type="password" className="h-9 w-full rounded-md border border-border bg-surface px-2.5 text-[13px] focus:border-primary focus:outline-none" />
          </div>

          <div className="rounded-md border border-border bg-surface p-3">
            <div className="mb-2 text-[11.5px] font-semibold text-muted-foreground">Password policy</div>
            <ul className="space-y-1 text-[12px]">
              {CHECKS.map((c) => (
                <li key={c} className="flex items-center gap-1.5 text-muted-foreground">
                  <CheckCircle2 className="h-3 w-3 text-success/60" /> {c}
                </li>
              ))}
            </ul>
          </div>

          <Link to="/login" className="inline-flex h-9 w-full items-center justify-center rounded-md bg-primary text-[13px] font-medium text-primary-foreground shadow-sm hover:bg-primary/90">
            Update password & sign in
          </Link>
        </form>
      </div>
    </div>
  );
}
