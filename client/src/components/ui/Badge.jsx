import { cn } from "../../utils/cn";
import { ORDER_STATUS_META, ROLE_META, STOCK_CHANGE_META } from "../../utils/constants";

const TONE_CLASSES = {
  brand: "bg-brand-50 text-brand-700 border-brand-200/80",
  pine: "bg-pine-900 text-white border-pine-800",
  success: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  warning: "bg-amber-50 text-amber-700 border-amber-200/80",
  danger: "bg-rose-50 text-rose-700 border-rose-200/80",
  info: "bg-sky-50 text-sky-700 border-sky-200/80",
  neutral: "bg-surface-subtle text-ink-secondary border-line",
};

const DOT_CLASSES = {
  brand: "bg-brand-500",
  pine: "bg-brand-400",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-rose-500",
  info: "bg-sky-500",
  neutral: "bg-slate-400",
};

export function Badge({
  children,
  tone = "neutral",
  dot = false,
  pulse = false,
  className,
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap",
        TONE_CLASSES[tone] || TONE_CLASSES.neutral,
        className
      )}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5">
          {pulse && (
            <span
              className={cn(
                "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75",
                DOT_CLASSES[tone] || DOT_CLASSES.neutral
              )}
            />
          )}
          <span
            className={cn(
              "relative inline-flex h-1.5 w-1.5 rounded-full",
              DOT_CLASSES[tone] || DOT_CLASSES.neutral
            )}
          />
        </span>
      )}
      {children}
    </span>
  );
}

export function RoleBadge({ role, dark = false, className }) {
  const meta = ROLE_META[role] || ROLE_META.viewer;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 whitespace-nowrap",
        dark ? meta.darkBadgeClass : meta.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {meta.shortLabel}
    </span>
  );
}

export function OrderStatusBadge({ status, className }) {
  const meta = ORDER_STATUS_META[status] || {
    label: status || "Unknown",
    badgeClass: "bg-surface-subtle text-ink-secondary border-line",
    dotClass: "bg-slate-400",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 capitalize whitespace-nowrap",
        meta.badgeClass,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dotClass)} />
      {meta.label}
    </span>
  );
}

export function StockTypeBadge({ type, className }) {
  const meta = STOCK_CHANGE_META[type] || {
    label: type || "Other",
    badgeClass: "bg-surface-subtle text-ink-secondary border-line",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium leading-5 capitalize whitespace-nowrap",
        meta.badgeClass,
        className
      )}
    >
      {meta.label}
    </span>
  );
}

export default Badge;
