import type { ButtonHTMLAttributes, ReactNode } from "react";

type BtnVariant = "primary" | "outline" | "ghost" | "default" | "secondary" | "destructive";
type BtnSize = "sm" | "md" | "lg";
type BadgeTone = "primary" | "success" | "warning" | "danger" | "muted" | "info" | "neutral" | "secondary";

export function Tabs({
  items,
  active,
  onTabChange,
}: {
  items: { key: string; label: string; count?: number }[];
  active: string;
  onTabChange?: (key: string) => void;
}) {
  return (
    <div className="flex items-center gap-1 overflow-x-auto">
      {items.map((t) => {
        const isActive = t.key === active;
        return (
          <button
            key={t.key}
            onClick={() => onTabChange?.(t.key)}
            className={`relative flex h-11 items-center gap-1.5 px-4 text-[14px] font-medium transition-colors ${isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
          >
            {t.label}
            {t.count !== undefined && (
              <span
                className={`rounded-md px-1.5 py-0.5 text-[12px] font-semibold tabular-nums ${isActive ? "bg-primary/10 text-primary" : "bg-surface-2 text-muted-foreground"
                  }`}
              >
                {t.count}
              </span>
            )}
            {isActive && <span className="absolute inset-x-0 bottom-0 h-[2px] rounded-t bg-primary" />}
          </button>
        );
      })}
    </div>
  );
}

export function Btn({
  variant = "default",
  size = "md",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: BtnVariant;
  size?: BtnSize;
  children: ReactNode;
}) {
  const base = "inline-flex items-center justify-center gap-2 rounded-md border text-sm font-medium transition-colors";
  const variants: Record<BtnVariant, string> = {
    primary: "border-transparent bg-primary text-primary-foreground hover:bg-primary/90",
    outline: "border-border bg-background text-foreground hover:bg-surface",
    ghost: "border-transparent bg-transparent text-foreground hover:bg-surface",
    default: "border-border bg-surface text-foreground hover:bg-surface/80",
    secondary: "border-transparent bg-surface-2 text-foreground hover:bg-surface",
    destructive: "border-transparent bg-destructive text-destructive-foreground hover:bg-destructive/90",
  };
  const sizes: Record<BtnSize, string> = {
    sm: "h-8 px-3",
    md: "h-9 px-4",
    lg: "h-10 px-5",
  };

  return (
    <button className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
      {children}
    </button>
  );
}

export function Badge({
  children,
  tone = "primary",
  className = "",
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  const tones: Record<BadgeTone, string> = {
    primary: "bg-primary/10 text-primary",
    success: "bg-emerald-500/10 text-emerald-600",
    warning: "bg-amber-500/10 text-amber-700",
    danger: "bg-red-500/10 text-red-600",
    muted: "bg-surface-2 text-muted-foreground",
    info: "bg-sky-500/10 text-sky-700",
    neutral: "bg-slate-500/10 text-slate-700",
    secondary: "bg-surface-2 text-muted-foreground",
  };

  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]} ${className}`}>{children}</span>;
}

export function PageHeader({
  title,
  description,
  actions,
  tabs,
  breadcrumbs,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
  tabs?: ReactNode;
  breadcrumbs?: Array<{ label: string }>;
}) {
  return (
    <div className="border-b border-border bg-background px-4 py-4">
      {breadcrumbs && breadcrumbs.length > 0 && (
        <div className="mb-2 flex items-center gap-1 text-sm text-muted-foreground">
          {breadcrumbs.map((item, index) => (
            <span key={`${item.label}-${index}`} className="flex items-center gap-1">
              {index > 0 && <span>/</span>}
              <span>{item.label}</span>
            </span>
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-xl font-semibold">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
      {tabs && <div className="mt-4">{tabs}</div>}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-background p-4 shadow-sm">
      {(title || action) && (
        <div className="mb-3 flex items-center justify-between gap-2">
          {title && <h3 className="text-sm font-semibold">{title}</h3>}
          {action && <div>{action}</div>}
        </div>
      )}
      {children}
    </section>
  );
}

export function Avatar({
  name,
  src,
  size = 28,
}: {
  name?: string;
  src?: string;
  size?: number;
}) {
  const initials = (name || "?")
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0] || "")
    .join("")
    .toUpperCase();

  if (src) {
    return <img src={src} alt={name || "Avatar"} className="rounded-full object-cover" style={{ width: size, height: size }} />;
  }

  return (
    <div className="flex items-center justify-center rounded-full bg-surface-2 text-xs font-semibold text-muted-foreground" style={{ width: size, height: size }}>
      {initials}
    </div>
  );
}

export function AvatarStack({
  names,
  size = 28,
  max = 3,
}: {
  names: string[];
  size?: number;
  max?: number;
}) {
  const visible = names.slice(0, max);
  const remaining = names.length - visible.length;

  return (
    <div className="flex items-center">
      {visible.map((name, index) => (
        <div key={`${name}-${index}`} className="-mr-2" style={{ zIndex: visible.length - index }}>
          <Avatar name={name} size={size} />
        </div>
      ))}
      {remaining > 0 && (
        <div className="flex items-center justify-center rounded-full border border-background bg-surface-2 text-xs font-semibold text-muted-foreground" style={{ width: size, height: size }}>
          +{remaining}
        </div>
      )}
    </div>
  );
}