import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "../../utils/cn";

const TONE_MAP = {
  brand: {
    iconWrap: "bg-brand-50 text-brand-700 border-brand-200/70",
    accentBar: "from-brand-500 to-brand-300",
    value: "text-ink",
  },
  pine: {
    iconWrap: "bg-pine-900 text-brand-300 border-pine-800",
    accentBar: "from-pine-900 to-brand-600",
    value: "text-ink",
  },
  amber: {
    iconWrap: "bg-amber-50 text-amber-700 border-amber-200/70",
    accentBar: "from-amber-500 to-amber-300",
    value: "text-amber-700",
  },
  danger: {
    iconWrap: "bg-rose-50 text-rose-600 border-rose-200/70",
    accentBar: "from-rose-500 to-rose-300",
    value: "text-rose-700",
  },
  info: {
    iconWrap: "bg-sky-50 text-sky-700 border-sky-200/70",
    accentBar: "from-sky-500 to-cyan-300",
    value: "text-ink",
  },
  success: {
    iconWrap: "bg-emerald-50 text-emerald-700 border-emerald-200/70",
    accentBar: "from-emerald-500 to-teal-300",
    value: "text-ink",
  },
};

function AnimatedCounter({ value }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    const duration = 520;
    const startTime = performance.now();
    let frameId;

    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frameId = requestAnimationFrame(tick);
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [value]);

  return <>{display.toLocaleString("en-IN")}</>;
}

export default function StatCard({
  label,
  value,
  sublabel,
  icon: Icon,
  tone = "brand",
  badge,
  className,
  onClick,
  delay = 0,
}) {
  const t = TONE_MAP[tone] || TONE_MAP.brand;
  const isNumeric = typeof value === "number" && Number.isFinite(value);
  const Comp = onClick ? motion.button : motion.div;

  return (
    <Comp
      type={onClick ? "button" : undefined}
      onClick={onClick}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn(
        "group relative w-full overflow-hidden rounded-2xl border border-line bg-surface p-5 text-left shadow-[var(--shadow-card)] transition-all duration-200",
        "hover:-translate-y-0.5 hover:border-line-strong hover:shadow-[var(--shadow-card-hover)]",
        onClick && "cursor-pointer",
        className
      )}
    >
      <div
        className={cn(
          "absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r opacity-90",
          t.accentBar
        )}
      />

      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.06em] text-ink-muted">
            {label}
          </p>
          <p
            className={cn(
              "mt-2 text-2xl sm:text-3xl font-display font-bold tracking-tight tabular-nums leading-none",
              t.value
            )}
          >
            {isNumeric ? <AnimatedCounter value={value} /> : (value ?? "—")}
          </p>
        </div>
        {Icon && (
          <div
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:scale-105",
              t.iconWrap
            )}
          >
            <Icon className="h-5 w-5" strokeWidth={1.8} />
          </div>
        )}
      </div>

      {(sublabel || badge) && (
        <div className="mt-3.5 flex items-center justify-between gap-2 text-xs">
          <span className="text-ink-muted truncate">{sublabel}</span>
          {badge}
        </div>
      )}
    </Comp>
  );
}
