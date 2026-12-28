import { useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { cn } from "../../utils/cn";

const WIDTH_CLASSES = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-xl",
  xl: "max-w-2xl",
};

export default function Drawer({
  open,
  onClose,
  title,
  subtitle,
  icon: Icon,
  size = "md",
  side = "right",
  children,
  footer,
  className,
  dark = false,
}) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") onClose?.();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const isLeft = side === "left";

  return (
    <AnimatePresence>
      {open && (
        <div
          className={cn(
            "fixed inset-0 z-50 flex",
            isLeft ? "justify-start" : "justify-end"
          )}
          role="dialog"
          aria-modal="true"
          aria-label={title || "Drawer"}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-pine-950/60 backdrop-blur-[3px]"
            onClick={onClose}
          />

          <motion.div
            initial={{ x: isLeft ? "-100%" : "100%" }}
            animate={{ x: 0 }}
            exit={{ x: isLeft ? "-100%" : "100%" }}
            transition={{ type: "spring", stiffness: 380, damping: 36 }}
            className={cn(
              "relative z-10 flex h-full w-full flex-col shadow-[var(--shadow-elevated)]",
              dark
                ? "bg-pine-900 text-white border-r border-white/10"
                : "bg-white text-ink border-l border-line",
              WIDTH_CLASSES[size] || WIDTH_CLASSES.md,
              className
            )}
          >
            {(title || onClose) && (
              <div
                className={cn(
                  "flex items-start justify-between gap-4 border-b px-6 py-4",
                  dark ? "border-white/10" : "border-line bg-surface-subtle/40"
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  {Icon && (
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                        dark
                          ? "bg-brand-500/15 text-brand-300 border-brand-400/30"
                          : "bg-brand-50 text-brand-700 border-brand-100"
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    {title && (
                      <h2 className="text-lg font-display font-bold truncate">
                        {title}
                      </h2>
                    )}
                    {subtitle && (
                      <p
                        className={cn(
                          "mt-0.5 text-xs",
                          dark ? "text-white/55" : "text-ink-muted"
                        )}
                      >
                        {subtitle}
                      </p>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className={cn(
                    "rounded-lg p-1.5 transition",
                    dark
                      ? "text-white/60 hover:bg-white/10 hover:text-white"
                      : "text-ink-muted hover:bg-surface-muted hover:text-ink"
                  )}
                  aria-label="Close drawer"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>
            )}

            <div
              className={cn(
                "flex-1 overflow-y-auto px-6 py-5",
                dark ? "custom-scroll-dark" : "custom-scroll"
              )}
            >
              {children}
            </div>

            {footer && (
              <div
                className={cn(
                  "border-t px-6 py-4",
                  dark
                    ? "border-white/10 bg-pine-950/40"
                    : "border-line bg-surface-subtle/60"
                )}
              >
                {footer}
              </div>
            )}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
