import { motion } from "framer-motion";
import { cn } from "../../utils/cn";

export default function Tabs({ items, activeKey, onChange, layoutId = "active-tab", className }) {
  return (
    <div
      className={cn(
        "inline-flex items-center gap-1 rounded-xl border border-line bg-surface-subtle p-1 overflow-x-auto max-w-full",
        className
      )}
      role="tablist"
    >
      {items.map((item) => {
        const active = item.key === activeKey;
        const Icon = item.icon;
        return (
          <button
            key={item.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(item.key)}
            className={cn(
              "relative inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap",
              active ? "text-ink" : "text-ink-muted hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: "spring", stiffness: 500, damping: 38 }}
                className="absolute inset-0 rounded-lg bg-white shadow-sm border border-line/70"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-2">
              {Icon && (
                <Icon
                  className={cn(
                    "h-4 w-4",
                    active ? "text-brand-600" : "text-ink-subtle"
                  )}
                />
              )}
              <span>{item.label}</span>
              {item.count !== undefined && (
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 text-[11px] font-semibold tabular-nums",
                    active
                      ? "bg-brand-50 text-brand-700"
                      : "bg-surface-muted text-ink-muted"
                  )}
                >
                  {item.count}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
