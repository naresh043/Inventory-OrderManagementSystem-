import { cn } from "../../utils/cn";

export function Card({ className, hover = false, children, ...props }) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-line bg-surface shadow-[var(--shadow-card)]",
        hover &&
          "transition-all duration-200 hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-card-hover)]",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}

export function CardHeader({ className, title, subtitle, action, icon: Icon }) {
  return (
    <div
      className={cn(
        "flex items-start justify-between gap-4 border-b border-line/80 px-5 py-4",
        className
      )}
    >
      <div className="flex items-start gap-3 min-w-0">
        {Icon && (
          <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-700 border border-brand-100">
            <Icon className="h-4 w-4" />
          </div>
        )}
        <div className="min-w-0">
          {title && (
            <h3 className="text-[15px] font-semibold text-ink truncate">
              {title}
            </h3>
          )}
          {subtitle && (
            <p className="mt-0.5 text-xs text-ink-muted">{subtitle}</p>
          )}
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function CardContent({ className, children }) {
  return <div className={cn("p-5", className)}>{children}</div>;
}

export default Card;
