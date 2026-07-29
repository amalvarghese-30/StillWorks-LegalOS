import { Link } from "react-router-dom";
import { Scale, ArrowLeft, Mail } from "lucide-react";

export default function ForgotPassword() {
  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-4 text-foreground">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-primary"><Scale className="h-4 w-4" /></div>
          <span className="text-[14px] font-semibold tracking-tight">StillWorks LegalOS</span>
        </div>
        <h1 className="text-[20px] font-semibold tracking-tight">Reset your password</h1>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Enter your work email and we'll send instructions to reset your password.
        </p>
        <form className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">Work email</label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
              <input
                type="email"
                placeholder="you@stillworks.law"
                className="h-9 w-full rounded-md border border-border bg-surface pl-8 pr-2.5 text-[13px] focus:border-primary focus:outline-none"
              />
            </div>
          </div>
          <Link to="/reset-password" className="inline-flex h-9 w-full items-center justify-center rounded-md bg-primary text-[13px] font-medium text-primary-foreground shadow-sm hover:bg-primary/90">
            Send reset link
          </Link>
        </form>
        <Link to="/login" className="mt-6 inline-flex items-center gap-1 text-[12.5px] font-medium text-muted-foreground hover:text-foreground">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
      </div>
    </div>
  );
}
