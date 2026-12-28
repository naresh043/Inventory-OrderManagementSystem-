import { forwardRef } from "react";
import { Loader2 } from "lucide-react";
import { cn } from "../../utils/cn";

const VARIANT_CLASSES = {
  primary:
    "bg-brand-600 text-white hover:bg-brand-700 active:bg-brand-800 shadow-sm shadow-brand-900/15 border border-transparent",
  secondary:
    "bg-brand-50 text-brand-700 hover:bg-brand-100 border border-brand-200/80",
  dark:
    "bg-pine-900 text-white hover:bg-pine-800 active:bg-pine-950 shadow-sm border border-pine-700/60",
  outline:
    "bg-white text-ink border border-line hover:bg-surface-subtle hover:border-line-strong",
  ghost:
    "bg-transparent text-ink-secondary hover:bg-surface-subtle hover:text-ink border border-transparent",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 active:bg-rose-800 shadow-sm shadow-rose-900/15 border border-transparent",
  dangerSoft:
    "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200/80",
  amber:
    "bg-amber-500 text-pine-950 hover:bg-amber-400 active:bg-amber-600 font-semibold shadow-sm border border-transparent",
};

const SIZE_CLASSES = {
  xs: "h-7 px-2.5 text-xs rounded-lg gap-1.5",
  sm: "h-9 px-3.5 text-xs rounded-lg gap-1.5",
  md: "h-10 px-4 text-sm rounded-xl gap-2",
  lg: "h-11 px-5 text-sm rounded-xl gap-2",
  xl: "h-12 px-6 text-[15px] rounded-xl gap-2.5",
  icon: "h-9 w-9 rounded-lg p-0",
  iconSm: "h-8 w-8 rounded-lg p-0",
};

const Button = forwardRef(function Button(
  {
    className,
    variant = "primary",
    size = "md",
    loading = false,
    disabled = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    type = "button",
    children,
    ...props
  },
  ref
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center font-medium transition-all duration-150 select-none whitespace-nowrap",
        "disabled:opacity-55 disabled:pointer-events-none",
        "active:scale-[0.985]",
        VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary,
        SIZE_CLASSES[size] || SIZE_CLASSES.md,
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin shrink-0" />
      ) : LeftIcon ? (
        <LeftIcon className="h-4 w-4 shrink-0" />
      ) : null}
      {children}
      {!loading && RightIcon ? <RightIcon className="h-4 w-4 shrink-0" /> : null}
    </button>
  );
});

export default Button;
