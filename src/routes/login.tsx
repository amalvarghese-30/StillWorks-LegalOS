import { Link } from "react-router-dom";
import { Scale, Eye, EyeOff, ShieldCheck, KeyRound, ChevronRight } from "lucide-react";
import { useState } from "react";

export default function LoginPage() {
  const [show, setShow] = useState(false);
  return (
    <div className="grid min-h-dvh grid-cols-1 bg-background text-foreground lg:grid-cols-[minmax(0,1fr)_520px]">
      {/* Left: brand pane */}
      <div className="relative hidden overflow-hidden border-r border-border bg-surface lg:flex lg:flex-col lg:justify-between p-10">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-primary"><Scale className="h-4 w-4" /></div>
          <span className="text-[14px] font-semibold tracking-tight">StillWorks LegalOS</span>
        </div>
        <div className="max-w-md">
          <div className="mb-3 inline-flex items-center gap-1.5 rounded border border-border bg-background px-2 py-1 text-[10.5px] font-semibold uppercase tracking-[0.09em] text-muted-foreground">
            <ShieldCheck className="h-3 w-3" /> SOC 2 · ISO 27001 · India DPDP
          </div>
          <h2 className="text-[26px] font-semibold leading-tight tracking-tight">The operating system for modern legal practices.</h2>
          <p className="mt-3 text-[13.5px] leading-relaxed text-muted-foreground">
            Matter management, deadlines, billing, discovery and client collaboration — one workspace, purpose-built for firms.
          </p>
          <ul className="mt-6 space-y-2 text-[12.5px] text-muted-foreground">
            {["End-to-end matter lifecycle", "Court-grade audit trail on every file", "Role-based access · 47 permissions", "Encrypted at rest with per-firm keys"].map((t) => (
              <li key={t} className="flex items-center gap-2"><span className="h-1 w-1 rounded-full bg-primary" /> {t}</li>
            ))}
          </ul>
        </div>
        <div className="text-[11px] text-muted-foreground">© 2026 StillWorks Technologies Pvt Ltd</div>
      </div>

      {/* Right: form */}
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/15 text-primary"><Scale className="h-4 w-4" /></div>
            <span className="text-[14px] font-semibold tracking-tight">StillWorks LegalOS</span>
          </div>

          <h1 className="text-[20px] font-semibold tracking-tight">Sign in to your workspace</h1>
          <p className="mt-1 text-[13px] text-muted-foreground">Use your firm email to continue.</p>

          <form className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-[11.5px] font-semibold text-muted-foreground">Work email</label>
              <input
                type="email"
                autoComplete="email"
                placeholder="priya.sharma@stillworks.law"
                className="h-9 w-full rounded-md border border-border bg-surface px-2.5 text-[13px] focus:border-primary focus:outline-none"
              />
            </div>
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-[11.5px] font-semibold text-muted-foreground">Password</label>
                <Link to="/forgot-password" className="text-[11.5px] font-medium text-primary hover:underline">Forgot?</Link>
              </div>
              <div className="relative">
                <input
                  type={show ? "text" : "password"}
                  autoComplete="current-password"
                  placeholder="••••••••••"
                  className="h-9 w-full rounded-md border border-border bg-surface px-2.5 pr-9 text-[13px] focus:border-primary focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShow((s) => !s)}
                  className="absolute right-1.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-surface-2 hover:text-foreground"
                >
                  {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
            <label className="flex items-center gap-2 text-[12.5px] text-muted-foreground">
              <input type="checkbox" className="h-3.5 w-3.5 accent-primary" defaultChecked /> Remember this device for 30 days
            </label>
            <Link
              to="/"
              className="inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-primary text-[13px] font-medium text-primary-foreground shadow-sm hover:bg-primary/90"
            >
              Sign in <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </form>

          <div className="my-6 flex items-center gap-3 text-[11px] uppercase tracking-[0.09em] text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> or <div className="h-px flex-1 bg-border" />
          </div>

          <div className="space-y-2">
            <button className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-border bg-surface text-[13px] font-medium hover:bg-accent">
              <KeyRound className="h-3.5 w-3.5" /> Continue with SAML SSO
            </button>
            <button className="flex h-9 w-full items-center justify-center gap-2 rounded-md border border-border bg-surface text-[13px] font-medium hover:bg-accent">
              <ShieldCheck className="h-3.5 w-3.5" /> Continue with Passkey
            </button>
          </div>

          <p className="mt-6 text-center text-[11.5px] text-muted-foreground">
            Protected by SOC 2 controls. By continuing you agree to the{" "}
            <a href="#" className="text-foreground hover:underline">Terms</a> and{" "}
            <a href="#" className="text-foreground hover:underline">Privacy Policy</a>.
          </p>
        </div>
      </div>
    </div>
  );
}
